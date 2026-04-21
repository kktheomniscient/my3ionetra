import argparse
import datetime
import json
import os
import re
import sys
from html import unescape
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urljoin, urlparse

import requests


TOGETHER_API_BASE = "https://api.together.xyz/v1"

PREFERRED_VISION_MODELS = [
    "Qwen/Qwen3-VL-8B-Instruct"
]

BASIC_PUJA_VLM_PROMPT = """You are analyzing one image for Hindu puja samagri (worship materials).

Identify visible items and estimate quality.

Return ONLY valid JSON with this exact schema:
{
  "detected_items": [
    {
      "item_name": "string",
      "quantity_estimate": "string",
      "quality_grade": "good|average|poor",
      "quality_notes": "string",
      "confidence": 0.0
    }
  ],
  "overall_puja_readiness": "complete|partial|insufficient",
  "missing_common_items": ["string"],
  "overall_quality_summary": "string"
}

Rules:
- Include only items clearly visible in the image.
- Use confidence between 0 and 1.
- If uncertain, include item with lower confidence.
- Do not include markdown or extra keys.
"""

META_TAG_RE = re.compile(r"<meta\s+[^>]*>", re.IGNORECASE)
IMG_TAG_RE = re.compile(r"<img\s+[^>]*>", re.IGNORECASE)
ATTR_RE = re.compile(r"([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*([\"'])(.*?)\2", re.IGNORECASE)
CLOUDINARY_URL_RE = re.compile(r"https?://[^\s\"'<>]*cloudinary\.com[^\s\"'<>]*", re.IGNORECASE)


class PipelineError(Exception):
    pass


def build_headers(api_key: str) -> Dict[str, str]:
    return {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "puja-vlm-pipeline/1.0",
    }


def list_together_models(api_key: str) -> List[Dict[str, Any]]:
    url = f"{TOGETHER_API_BASE}/models"
    response = requests.get(url, headers=build_headers(api_key), timeout=60)

    if response.status_code >= 400:
        raise PipelineError(
            f"Failed to list models: HTTP {response.status_code} - {response.text}"
        )

    data = response.json()
    if isinstance(data, dict) and isinstance(data.get("data"), list):
        return data["data"]
    if isinstance(data, list):
        return data

    raise PipelineError("Unexpected /models response format.")


def model_id(model: Any) -> Optional[str]:
    if isinstance(model, str):
        return model
    if isinstance(model, dict):
        return model.get("id") or model.get("name")
    return None


def print_models_to_console(
    models: List[Dict[str, Any]], max_models: int, show_all_models: bool
) -> List[str]:
    ids = sorted({mid for mid in (model_id(m) for m in models) if mid})

    print(f"\nTotal models returned by Together: {len(ids)}")
    if not ids:
        print("No models returned.")
        return []

    shown = ids if show_all_models else ids[:max_models]

    print("Available models:")
    for mid in shown:
        print(f"- {mid}")

    if len(ids) > len(shown):
        remaining = len(ids) - len(shown)
        print(f"... {remaining} more models not shown. Use --show-all-models to print all.")

    return ids


def find_vision_like_models(model_ids: List[str]) -> List[str]:
    keywords = (
        "vision",
        "-vl",
        "vl-",
        "pixtral",
        "llava",
        "multimodal",
        "gemma-3",
    )

    result = []
    for mid in model_ids:
        lowered = mid.lower()
        if any(token in lowered for token in keywords):
            result.append(mid)

    return sorted(result)


def choose_model(user_model: Optional[str], all_model_ids: List[str]) -> str:
    if user_model:
        if user_model not in all_model_ids:
            print(
                "Warning: --model not found in current /models output. "
                "Will still try to use it."
            )
        return user_model

    lower_map = {m.lower(): m for m in all_model_ids}

    for pref in PREFERRED_VISION_MODELS:
        if pref.lower() in lower_map:
            return lower_map[pref.lower()]

    vision_like = find_vision_like_models(all_model_ids)
    if vision_like:
        return vision_like[0]

    raise PipelineError(
        "No vision-like model detected from Together /models. "
        "Pass --model manually."
    )


def build_model_attempt_order(initial_model: str, vision_model_ids: List[str]) -> List[str]:
    ordered: List[str] = []
    seen = set()

    def add(mid: Optional[str]) -> None:
        if not mid:
            return
        if mid in seen:
            return
        seen.add(mid)
        ordered.append(mid)

    add(initial_model)

    lower_map = {m.lower(): m for m in vision_model_ids}
    for pref in PREFERRED_VISION_MODELS:
        add(lower_map.get(pref.lower()))

    for mid in vision_model_ids:
        add(mid)

    return ordered


def is_non_serverless_error(error_text: str) -> bool:
    lowered = error_text.lower()
    return (
        "model_not_available" in lowered
        or "non-serverless model" in lowered
        or "unable to access non-serverless model" in lowered
    )


def call_together_with_fallback(
    api_key: str,
    model_attempt_order: List[str],
    image_url: str,
    prompt: str,
) -> Tuple[str, Dict[str, Any]]:
    if not model_attempt_order:
        raise PipelineError("No model candidates available to run VLM call.")

    last_error: Optional[PipelineError] = None

    for idx, candidate_model in enumerate(model_attempt_order, start=1):
        print(f"Trying model {idx}/{len(model_attempt_order)}: {candidate_model}")
        try:
            completion = call_together_chat_completion(
                api_key=api_key,
                model_name=candidate_model,
                image_url=image_url,
                prompt=prompt,
            )
            return candidate_model, completion
        except PipelineError as exc:
            message = str(exc)
            if is_non_serverless_error(message):
                print(
                    "Model unavailable for serverless access with this key. "
                    "Trying next candidate..."
                )
                last_error = exc
                continue
            raise

    if last_error:
        raise last_error

    raise PipelineError("VLM call failed for all candidate models.")


def is_cloudinary_domain(url: str) -> bool:
    try:
        parsed = urlparse(url)
        return "cloudinary.com" in parsed.netloc.lower()
    except Exception:
        return False


def is_probable_image_url(url: str) -> bool:
    parsed = urlparse(url)
    path = parsed.path.lower()

    if "/image/upload/" in path:
        return True

    for ext in (".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff", ".heic"):
        if path.endswith(ext):
            return True

    return False


def parse_attributes(tag: str) -> Dict[str, str]:
    attrs: Dict[str, str] = {}
    for match in ATTR_RE.finditer(tag):
        key = match.group(1).strip().lower()
        val = unescape(match.group(3).strip())
        attrs[key] = val
    return attrs


def extract_cloudinary_candidates_from_html(page_html: str, page_url: str) -> List[str]:
    candidates: List[str] = []

    for meta_tag in META_TAG_RE.findall(page_html):
        attrs = parse_attributes(meta_tag)
        marker = (attrs.get("property") or attrs.get("name") or "").lower()
        if marker in {"og:image", "twitter:image", "twitter:image:src"}:
            content = attrs.get("content")
            if content:
                candidates.append(urljoin(page_url, content))

    for img_tag in IMG_TAG_RE.findall(page_html):
        attrs = parse_attributes(img_tag)
        for key in ("src", "data-src", "data-original"):
            raw = attrs.get(key)
            if raw:
                candidates.append(urljoin(page_url, raw))

    for raw_url in CLOUDINARY_URL_RE.findall(page_html):
        candidates.append(raw_url)

    seen = set()
    deduped: List[str] = []
    for c in candidates:
        item = c.strip()
        if not item:
            continue
        if item in seen:
            continue
        seen.add(item)
        deduped.append(item)

    return deduped


def resolve_cloudinary_image_url(input_url: str) -> str:
    if is_cloudinary_domain(input_url) and is_probable_image_url(input_url):
        return input_url

    # If it is already a direct image URL (non-Cloudinary), still allow it.
    if is_probable_image_url(input_url):
        return input_url

    response = requests.get(
        input_url,
        headers={"User-Agent": "Mozilla/5.0 (compatible; puja-vlm-pipeline/1.0)"},
        timeout=60,
    )
    if response.status_code >= 400:
        raise PipelineError(
            f"Unable to fetch webpage URL for image extraction: HTTP {response.status_code}"
        )

    html = response.text
    candidates = extract_cloudinary_candidates_from_html(html, input_url)

    cloudinary_images = [
        c for c in candidates if is_cloudinary_domain(c) and is_probable_image_url(c)
    ]
    if cloudinary_images:
        return cloudinary_images[0]

    any_cloudinary = [c for c in candidates if is_cloudinary_domain(c)]
    if any_cloudinary:
        return any_cloudinary[0]

    probable_images = [c for c in candidates if is_probable_image_url(c)]
    if probable_images:
        return probable_images[0]

    raise PipelineError(
        "No image URL found from the provided link. "
        "Provide a direct image URL or a webpage containing an image."
    )


def call_together_chat_completion(
    api_key: str, model_name: str, image_url: str, prompt: str
) -> Dict[str, Any]:
    url = f"{TOGETHER_API_BASE}/chat/completions"

    payload: Dict[str, Any] = {
        "model": model_name,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": image_url}},
                ],
            }
        ],
        "temperature": 0.1,
        "max_tokens": 900,
        "response_format": {"type": "json_object"},
    }

    response = requests.post(
        url,
        headers=build_headers(api_key),
        json=payload,
        timeout=180,
    )

    if response.status_code >= 400 and "response_format" in response.text.lower():
        payload.pop("response_format", None)
        response = requests.post(
            url,
            headers=build_headers(api_key),
            json=payload,
            timeout=180,
        )

    if response.status_code >= 400:
        raise PipelineError(
            f"VLM call failed: HTTP {response.status_code} - {response.text}"
        )

    return response.json()


def coerce_content_to_text(content: Any) -> str:
    if isinstance(content, str):
        return content

    if isinstance(content, list):
        parts: List[str] = []
        for part in content:
            if isinstance(part, str):
                parts.append(part)
                continue
            if isinstance(part, dict):
                text_value = part.get("text")
                if isinstance(text_value, str):
                    parts.append(text_value)
        return "\n".join(parts).strip()

    return str(content)


def strip_code_fences(text: str) -> str:
    value = text.strip()
    if value.startswith("```"):
        lines = value.splitlines()
        if lines:
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        value = "\n".join(lines).strip()
    return value


def extract_first_json_object(text: str) -> Optional[str]:
    start = text.find("{")
    while start != -1:
        depth = 0
        in_string = False
        escape = False

        for idx in range(start, len(text)):
            ch = text[idx]

            if in_string:
                if escape:
                    escape = False
                elif ch == "\\":
                    escape = True
                elif ch == '"':
                    in_string = False
                continue

            if ch == '"':
                in_string = True
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    return text[start : idx + 1]

        start = text.find("{", start + 1)

    return None


def parse_json_from_model_text(raw_text: str) -> Dict[str, Any]:
    cleaned = strip_code_fences(raw_text)

    try:
        obj = json.loads(cleaned)
        if isinstance(obj, dict):
            return obj
    except json.JSONDecodeError:
        pass

    candidate = extract_first_json_object(cleaned)
    if candidate:
        try:
            obj = json.loads(candidate)
            if isinstance(obj, dict):
                return obj
        except json.JSONDecodeError:
            pass

    return {
        "detected_items": [],
        "overall_puja_readiness": "insufficient",
        "missing_common_items": [],
        "overall_quality_summary": "Model output was not valid JSON.",
        "raw_model_response": raw_text,
    }


def run_pipeline(
    api_key: str,
    user_input_url: str,
    requested_model: Optional[str],
    max_models: int,
    show_all_models: bool,
) -> Dict[str, Any]:
    print("Step 1/4: Listing Together models...")
    models = list_together_models(api_key)
    all_model_ids = print_models_to_console(models, max_models=max_models, show_all_models=show_all_models)

    vision_like = find_vision_like_models(all_model_ids)
    print(f"\nVision-like models detected: {len(vision_like)}")
    if vision_like:
        preview = vision_like[:20]
        for mid in preview:
            print(f"- {mid}")
        if len(vision_like) > len(preview):
            print(f"... and {len(vision_like) - len(preview)} more vision-like models.")

    if requested_model:
        model_name = choose_model(requested_model, all_model_ids)
    else:
        model_name = choose_model(None, vision_like)

    model_attempt_order = build_model_attempt_order(model_name, vision_like)
    print(f"\nSelected model: {model_name}")

    print("\nStep 2/4: Resolving image URL from provided link...")
    image_url = resolve_cloudinary_image_url(user_input_url)
    print(f"Resolved image URL: {image_url}")

    print("\nStep 3/4: Calling Together VLM...")
    model_used, completion = call_together_with_fallback(
        api_key=api_key,
        model_attempt_order=model_attempt_order,
        image_url=image_url,
        prompt=BASIC_PUJA_VLM_PROMPT,
    )

    try:
        content = completion["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError):
        raise PipelineError(
            "Unexpected Together completion format. "
            f"Raw response: {json.dumps(completion, ensure_ascii=True)}"
        )

    raw_text = coerce_content_to_text(content)
    parsed = parse_json_from_model_text(raw_text)

    parsed["source_image_url"] = image_url
    parsed["model_used"] = model_used
    parsed["timestamp_utc"] = datetime.datetime.now(datetime.timezone.utc).isoformat()

    return parsed


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="End-to-end Together VLM pipeline for Cloudinary image puja samagri detection."
    )
    parser.add_argument(
        "--url",
        required=True,
        help="Cloudinary image URL OR webpage URL containing an image.",
    )
    parser.add_argument(
        "--model",
        default=None,
        help="Optional Together model ID. If omitted, best known vision model is auto-selected.",
    )
    parser.add_argument(
        "--output",
        default="vlm_result.json",
        help="Output JSON file path (default: vlm_result.json).",
    )
    parser.add_argument(
        "--max-models",
        type=int,
        default=150,
        help="Maximum models to print when --show-all-models is not set.",
    )
    parser.add_argument(
        "--show-all-models",
        action="store_true",
        help="Print all models returned by Together /models.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()

    api_key = os.getenv("TOGETHER_API_KEY", "").strip()
    if not api_key:
        print("ERROR: TOGETHER_API_KEY is missing.")
        print("Set it first, for example in PowerShell:")
        print("$env:TOGETHER_API_KEY = \"your_api_key_here\"")
        return 1

    try:
        result = run_pipeline(
            api_key=api_key,
            user_input_url=args.url,
            requested_model=args.model,
            max_models=max(1, args.max_models),
            show_all_models=args.show_all_models,
        )
    except PipelineError as exc:
        print(f"Pipeline error: {exc}")
        return 1
    except requests.RequestException as exc:
        print(f"Network error: {exc}")
        return 1

    print("\nStep 4/4: Final JSON response")
    print(json.dumps(result, indent=2, ensure_ascii=True))

    output_path = args.output.strip()
    if output_path:
        with open(output_path, "w", encoding="utf-8") as fp:
            json.dump(result, fp, indent=2, ensure_ascii=True)
        print(f"\nSaved JSON to: {output_path}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
