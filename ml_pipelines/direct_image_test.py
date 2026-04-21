import argparse
import base64
import datetime
import json
import mimetypes
import os
from pathlib import Path
from typing import Any, Dict, Optional

import requests

from samgri import (
    BASIC_PUJA_VLM_PROMPT,
    PipelineError,
    build_model_attempt_order,
    call_together_with_fallback,
    choose_model,
    coerce_content_to_text,
    find_vision_like_models,
    list_together_models,
    parse_json_from_model_text,
    print_models_to_console,
)


def image_input_to_together_url(image_input: str) -> str:
    value = image_input.strip()
    lowered = value.lower()

    if lowered.startswith("http://") or lowered.startswith("https://"):
        return value

    path = Path(value).expanduser().resolve()
    if not path.exists() or not path.is_file():
        raise PipelineError(f"Image path does not exist or is not a file: {path}")

    mime_type, _ = mimetypes.guess_type(str(path))
    if not mime_type:
        mime_type = "image/jpeg"

    raw = path.read_bytes()
    encoded = base64.b64encode(raw).decode("ascii")
    return f"data:{mime_type};base64,{encoded}"


def run_direct_image_test(
    api_key: str,
    image_input: str,
    requested_model: Optional[str],
    max_models: int,
    show_all_models: bool,
) -> Dict[str, Any]:
    print("Step 1/4: Listing Together models...")
    models = list_together_models(api_key)
    all_model_ids = print_models_to_console(
        models, max_models=max_models, show_all_models=show_all_models
    )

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

    print("\nStep 2/4: Preparing direct image input...")
    image_url = image_input_to_together_url(image_input)

    if image_url.startswith("data:"):
        print("Using local image file as data URL.")
    else:
        print(f"Using remote image URL: {image_url}")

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
    parsed["source_image_input"] = image_input
    parsed["model_used"] = model_used
    parsed["timestamp_utc"] = datetime.datetime.now(datetime.timezone.utc).isoformat()

    return parsed


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Direct image test for Together VLM puja samagri JSON output."
    )
    parser.add_argument(
        "--image",
        required=True,
        help="Direct image URL or local image file path.",
    )
    parser.add_argument(
        "--model",
        default=None,
        help="Optional Together model ID. If omitted, auto-selects a vision model.",
    )
    parser.add_argument(
        "--output",
        default="direct_image_result.json",
        help="Output JSON file path (default: direct_image_result.json).",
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
        print("Set it in PowerShell:")
        print("$env:TOGETHER_API_KEY = \"your_api_key_here\"")
        return 1

    try:
        result = run_direct_image_test(
            api_key=api_key,
            image_input=args.image,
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
    raise SystemExit(main())
