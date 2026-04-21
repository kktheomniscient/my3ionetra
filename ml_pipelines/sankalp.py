import argparse
import datetime
import json
import os
import re
import shutil
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional

import requests

from avahan import (
    DEFAULT_TRANSCRIBE_MODEL,
    DEFAULT_VISION_MODEL,
    add_pca_features,
    call_multimodal_with_fallback,
    download_video_to_file,
    estimate_chat_cost_usd,
    estimate_transcribe_cost_usd,
    extract_audio_wav,
    get_model_pricing,
    get_video_metadata,
    get_wav_duration_seconds,
    image_path_to_data_url,
    pick_keyframes,
    sample_video_frames,
    score_keyframe_novelty,
    transcribe_audio,
)
from samgri import (
    PipelineError,
    build_model_attempt_order,
    choose_model,
    coerce_content_to_text,
    find_vision_like_models,
    list_together_models,
    parse_json_from_model_text,
    print_models_to_console,
)


STANDARD_SANKALP_STEPS = [
    "Achamana and Shuddhi: purification and readiness before Sankalp.",
    "Desha Kala Uccharana: mention of place, date/tithi, and ritual context.",
    "Yajamana Identification: explicit name, gotra, and family/person reference.",
    "Sankalp Uddesha: clear statement of purpose and intended prayer objective.",
    "Deity Invocation Witness: devotion statement before chosen deity.",
    "Jala Pushpa Sankalp: symbolic offering while confirming Sankalp verbally.",
    "Prarthana Samarpana: closing affirmation of intention and surrender.",
]


def as_list_of_strings(value: Any) -> List[str]:
    if isinstance(value, list):
        return [str(item) for item in value if str(item).strip()]
    if isinstance(value, str) and value.strip():
        return [value.strip()]
    return []


def clamp_float_0_1(value: Any, default: float = 0.0) -> float:
    try:
        num = float(value)
    except Exception:
        return default
    if num < 0:
        return 0.0
    if num > 1:
        return 1.0
    return num


def clamp_percent(value: Any, default: int = 0) -> int:
    try:
        num = int(round(float(value)))
    except Exception:
        return default
    if num < 0:
        return 0
    if num > 100:
        return 100
    return num


def pick_name_and_reason_from_transcript(transcript_text: str) -> Dict[str, str]:
    text = (transcript_text or "").strip()
    if not text:
        return {
            "name": "not_found",
            "name_phrase": "not_found",
            "reason": "not_found",
            "reason_phrase": "not_found",
            "gotra": "not_found",
            "place": "not_found",
            "time_reference": "not_found",
        }

    name = "not_found"
    name_phrase = "not_found"
    gotra = "not_found"

    gotra_match = re.search(r"([\u0900-\u097Fa-zA-Z\s]{2,60})\s+गोत्?र", text)
    if gotra_match:
        phrase = gotra_match.group(0).strip()
        name_phrase = phrase
        gotra = phrase
        lead = gotra_match.group(1).strip()
        lead_words = [w for w in re.split(r"\s+", lead) if w]
        if lead_words:
            name = " ".join(lead_words[-3:])

    if name == "not_found":
        simple_name = re.search(
            r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2}|[\u0900-\u097F]{2,}(?:\s+[\u0900-\u097F]{2,}){1,2})",
            text,
        )
        if simple_name:
            name = simple_name.group(0).strip()
            name_phrase = simple_name.group(0).strip()

    reason = "not_found"
    reason_phrase = "not_found"
    sentence_splits = re.split(r"[।.!?]\s*", text)
    reason_keywords = [
        "संकल्प",
        "उद्देश्य",
        "लिए",
        "हेतु",
        "दान",
        "कल्याण",
        "शांति",
        "prosperity",
        "health",
        "success",
        "for",
    ]
    for sentence in sentence_splits:
        s = sentence.strip()
        if not s:
            continue
        lower = s.lower()
        if any(k in lower for k in reason_keywords):
            reason = s
            reason_phrase = s
            break

    place = "not_found"
    place_match = re.search(r"([\u0900-\u097Fa-zA-Z\s]{2,50})\s+में", text)
    if place_match:
        place = place_match.group(1).strip()

    time_reference = "not_found"
    time_match = re.search(r"(आज|तिथि|वार|मास|संवत|date|today|month)", text, flags=re.IGNORECASE)
    if time_match:
        time_reference = time_match.group(0)

    return {
        "name": name,
        "name_phrase": name_phrase,
        "reason": reason,
        "reason_phrase": reason_phrase,
        "gotra": gotra,
        "place": place,
        "time_reference": time_reference,
    }


def normalize_sankalp_analysis(
    llm_json: Dict[str, Any],
    transcript_text: str,
    transcript_language: str,
) -> Dict[str, Any]:
    raw = llm_json if isinstance(llm_json, dict) else {}
    heuristic = pick_name_and_reason_from_transcript(transcript_text)

    top_lang = str(raw.get("detected_language") or transcript_language or "unknown")
    top_lines = as_list_of_strings(raw.get("possible_sanskrit_or_mantra_lines"))
    top_interp = str(raw.get("english_interpretation") or "")

    audio_src = raw.get("audio_analysis") if isinstance(raw.get("audio_analysis"), dict) else {}
    audio_analysis = {
        "detected_language": str(audio_src.get("detected_language") or top_lang or "unknown"),
        "possible_sanskrit_or_mantra_lines": (
            as_list_of_strings(audio_src.get("possible_sanskrit_or_mantra_lines")) or top_lines
        ),
        "english_interpretation": str(audio_src.get("english_interpretation") or top_interp or ""),
    }

    sankalp_src = raw.get("sankalp_extraction") if isinstance(raw.get("sankalp_extraction"), dict) else {}
    identifiers = sankalp_src.get("other_identifiers") if isinstance(sankalp_src.get("other_identifiers"), dict) else {}
    sankalp_extraction = {
        "person_or_client_name": str(
            sankalp_src.get("person_or_client_name") or heuristic["name"] or "not_found"
        ),
        "name_source_phrase": str(
            sankalp_src.get("name_source_phrase") or heuristic["name_phrase"] or "not_found"
        ),
        "name_confidence": clamp_float_0_1(sankalp_src.get("name_confidence"), default=0.35),
        "sankalp_reason": str(sankalp_src.get("sankalp_reason") or heuristic["reason"] or "not_found"),
        "reason_source_phrase": str(
            sankalp_src.get("reason_source_phrase") or heuristic["reason_phrase"] or "not_found"
        ),
        "reason_confidence": clamp_float_0_1(sankalp_src.get("reason_confidence"), default=0.35),
        "other_identifiers": {
            "gotra": str(identifiers.get("gotra") or heuristic["gotra"] or "not_found"),
            "place": str(identifiers.get("place") or heuristic["place"] or "not_found"),
            "time_reference": str(
                identifiers.get("time_reference") or heuristic["time_reference"] or "not_found"
            ),
        },
    }

    visual_src = raw.get("visual_analysis") if isinstance(raw.get("visual_analysis"), dict) else {}
    visual_analysis = {
        "detected_ritual_actions": as_list_of_strings(visual_src.get("detected_ritual_actions")),
        "key_evidence": as_list_of_strings(visual_src.get("key_evidence")),
    }

    comparison_src = (
        raw.get("comparison_with_standard_sankalp")
        if isinstance(raw.get("comparison_with_standard_sankalp"), dict)
        else {}
    )
    raw_matched = comparison_src.get("matched_steps") if isinstance(comparison_src.get("matched_steps"), list) else []
    matched_steps: List[Dict[str, Any]] = []
    for entry in raw_matched:
        if not isinstance(entry, dict):
            continue
        matched_steps.append(
            {
                "step": str(entry.get("step") or ""),
                "status": str(entry.get("status") or "partial"),
                "evidence": str(entry.get("evidence") or ""),
                "score_percent": clamp_percent(entry.get("score_percent"), default=0),
            }
        )

    comparison = {
        "matched_steps": matched_steps,
        "missing_steps": as_list_of_strings(comparison_src.get("missing_steps")),
        "overall_sankalp_compliance_percent": clamp_percent(
            comparison_src.get("overall_sankalp_compliance_percent"),
            default=0,
        ),
        "confidence": clamp_float_0_1(comparison_src.get("confidence"), default=0.4),
    }

    return {
        "event_summary": str(raw.get("event_summary") or "Sankalp analysis completed."),
        "audio_analysis": audio_analysis,
        "sankalp_extraction": sankalp_extraction,
        "visual_analysis": visual_analysis,
        "comparison_with_standard_sankalp": comparison,
        "practical_improvements": as_list_of_strings(raw.get("practical_improvements")),
    }


def build_sankalp_prompt(
    event_description: str,
    transcript_text: str,
    transcript_language: str,
    video_duration_sec: float,
    keyframe_brief: List[Dict[str, Any]],
) -> str:
    steps_text = "\n".join([f"{idx + 1}. {step}" for idx, step in enumerate(STANDARD_SANKALP_STEPS)])
    keyframe_text = json.dumps(keyframe_brief, ensure_ascii=True)

    return f"""You are an expert in Hindu ritual analysis focused on Sankalp.

User event description:
{event_description}

Audio transcript language hint: {transcript_language}
Audio transcript:
{transcript_text}

Video duration seconds: {video_duration_sec:.2f}
Keyframe metadata:
{keyframe_text}

Standard Sankalp reference steps:
{steps_text}

Task:
- Analyze visual frames + transcript jointly.
- Detect whether Sankalp ritual declaration is present.
- Extract person/client name mentioned in mantra/transcript.
- Extract reason/intention for Sankalp.
- Compare observed ritual against the standard Sankalp reference.
- Compute overall compliance percentage from 0 to 100.
- If Sanskrit mantra appears, provide English interpretation.

Return ONLY valid JSON with this exact schema:
{{
  "event_summary": "string",
  "audio_analysis": {{
    "detected_language": "string",
    "possible_sanskrit_or_mantra_lines": ["string"],
    "english_interpretation": "string"
  }},
  "sankalp_extraction": {{
    "person_or_client_name": "string",
    "name_source_phrase": "string",
    "name_confidence": 0.0,
    "sankalp_reason": "string",
    "reason_source_phrase": "string",
    "reason_confidence": 0.0,
    "other_identifiers": {{
      "gotra": "string",
      "place": "string",
      "time_reference": "string"
    }}
  }},
  "visual_analysis": {{
    "detected_ritual_actions": ["string"],
    "key_evidence": ["string"]
  }},
  "comparison_with_standard_sankalp": {{
    "matched_steps": [
      {{
        "step": "string",
        "status": "matched|partial|missing",
        "evidence": "string",
        "score_percent": 0
      }}
    ],
    "missing_steps": ["string"],
    "overall_sankalp_compliance_percent": 0,
    "confidence": 0.0
  }},
  "practical_improvements": ["string"]
}}

Rules:
- No markdown.
- No keys outside schema.
- Use "not_found" where person name or reason is not clear.
- name_confidence, reason_confidence, and confidence must be between 0 and 1.
- overall_sankalp_compliance_percent must be integer 0-100.
"""


def run_sankalp_pipeline(
    api_key: str,
    video_input: str,
    event_description: str,
    requested_model: Optional[str],
    transcribe_model: str,
    frame_count: int,
    sample_every_sec: float,
    max_candidates: int,
    min_gap_sec: float,
    max_tokens: int,
    max_video_mb: int,
    max_models: int,
    show_all_models: bool,
    budget_usd: float,
    min_runs_required: int,
    workdir: Optional[str],
    keep_artifacts: bool,
) -> Dict[str, Any]:
    print("Step 1/6: Listing Together models...")
    models = list_together_models(api_key)
    all_model_ids = print_models_to_console(models, max_models=max_models, show_all_models=show_all_models)

    vision_like = find_vision_like_models(all_model_ids)
    print(f"\nVision-like models detected: {len(vision_like)}")
    for model_name in vision_like[:20]:
        print(f"- {model_name}")
    if len(vision_like) > 20:
        print(f"... and {len(vision_like) - 20} more vision-like models.")

    if requested_model:
        selected_model = choose_model(requested_model, all_model_ids)
    else:
        selected_model = choose_model(DEFAULT_VISION_MODEL, all_model_ids)

    model_attempt_order = build_model_attempt_order(selected_model, vision_like)
    print(f"\nSelected vision model: {selected_model}")
    print(f"Selected transcribe model: {transcribe_model}")

    created_temp_dir = False
    artifacts_dir: Path
    if workdir:
        artifacts_dir = Path(workdir).expanduser().resolve()
        artifacts_dir.mkdir(parents=True, exist_ok=True)
    else:
        artifacts_dir = Path(tempfile.mkdtemp(prefix="sankalp_pipeline_"))
        created_temp_dir = True

    video_path = artifacts_dir / "input_video.mp4"
    audio_path = artifacts_dir / "audio.wav"
    frames_dir = artifacts_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    try:
        print("\nStep 2/6: Downloading video and extracting audio...")
        download_video_to_file(video_input, video_path, max_video_mb=max_video_mb)
        metadata = get_video_metadata(video_path)

        has_audio, audio_error = extract_audio_wav(video_path, audio_path)
        audio_duration_sec = get_wav_duration_seconds(audio_path) if has_audio else 0.0

        transcript = {
            "id": None,
            "language": "unknown",
            "duration": audio_duration_sec,
            "text": "",
        }

        if has_audio:
            transcript = transcribe_audio(api_key, audio_path, transcribe_model=transcribe_model)
            print("Audio transcription completed.")
        else:
            print("No usable audio stream detected; continuing with visual analysis only.")
            if audio_error:
                print(f"Audio extraction note: {audio_error[:300]}")

        print("\nStep 3/6: Extracting and scoring keyframes (histogram + PCA + SSIM)...")
        candidates, metadata = sample_video_frames(
            video_path=video_path,
            frames_dir=frames_dir,
            sample_every_sec=sample_every_sec,
            max_candidates=max_candidates,
        )
        add_pca_features(candidates, pca_components=8)
        score_keyframe_novelty(candidates)
        keyframes = pick_keyframes(
            candidates=candidates,
            frame_count=frame_count,
            min_gap_sec=min_gap_sec,
        )

        keyframe_brief: List[Dict[str, Any]] = []
        image_data_urls: List[str] = []
        for item in keyframes:
            keyframe_brief.append(
                {
                    "frame_index": int(item["frame_index"]),
                    "timestamp_sec": round(float(item["timestamp_sec"]), 3),
                    "novelty_score": round(float(item["novelty_score"]), 4),
                    "hist_delta": round(float(item["hist_delta"]), 4),
                    "pca_delta": round(float(item["pca_delta"]), 4),
                    "ssim_delta": round(float(item["ssim_delta"]), 4),
                    "image_file": item["image_path"].name,
                }
            )
            image_data_urls.append(image_path_to_data_url(item["image_path"]))

        prompt = build_sankalp_prompt(
            event_description=event_description,
            transcript_text=transcript.get("text") or "",
            transcript_language=transcript.get("language") or "unknown",
            video_duration_sec=float(metadata.get("duration_sec") or 0.0),
            keyframe_brief=keyframe_brief,
        )

        print("\nStep 4/6: Calling Together multimodal analysis...")
        model_used, completion = call_multimodal_with_fallback(
            api_key=api_key,
            model_attempt_order=model_attempt_order,
            prompt=prompt,
            image_data_urls=image_data_urls,
            max_tokens=max_tokens,
        )

        try:
            content = completion["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError):
            raise PipelineError(
                "Unexpected multimodal completion format. "
                f"Raw response: {json.dumps(completion, ensure_ascii=True)}"
            )

        raw_text = coerce_content_to_text(content)
        llm_json = parse_json_from_model_text(raw_text)
        llm_json = normalize_sankalp_analysis(
            llm_json=llm_json,
            transcript_text=transcript.get("text") or "",
            transcript_language=transcript.get("language") or "unknown",
        )

        print("\nStep 5/6: Calculating budget and run estimates...")
        usage = completion.get("usage") or {}
        vision_pricing = get_model_pricing(models, model_used)
        transcribe_pricing = get_model_pricing(models, transcribe_model)

        chat_cost = estimate_chat_cost_usd(usage, vision_pricing)
        transcribe_cost = estimate_transcribe_cost_usd(
            transcript_text=transcript.get("text") or "",
            duration_sec=float(transcript.get("duration") or audio_duration_sec or 0.0),
            pricing=transcribe_pricing,
        )
        total_estimated_cost = chat_cost + transcribe_cost
        estimated_runs = int(budget_usd / total_estimated_cost) if total_estimated_cost > 0 else 999_999

        budget_check = {
            "budget_usd": round(budget_usd, 4),
            "min_runs_required": int(min_runs_required),
            "estimated_cost_per_run_usd": round(total_estimated_cost, 6),
            "estimated_runs_with_budget": int(estimated_runs),
            "passes_min_runs_requirement": bool(estimated_runs >= min_runs_required),
            "cost_breakdown": {
                "vision_cost_usd": round(chat_cost, 6),
                "audio_transcription_cost_usd": round(transcribe_cost, 6),
            },
            "token_usage": usage,
        }

        print("\nStep 6/6: Preparing final JSON output...")
        result: Dict[str, Any] = {
            "pipeline": {
                "timestamp_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "video_input": video_input,
                "event_description": event_description,
                "vision_model_used": model_used,
                "transcribe_model_used": transcribe_model,
            },
            "video_metadata": {
                "duration_sec": round(float(metadata.get("duration_sec") or 0.0), 3),
                "fps": round(float(metadata.get("fps") or 0.0), 3),
                "frame_count": int(float(metadata.get("frame_count") or 0.0)),
                "width": int(float(metadata.get("width") or 0.0)),
                "height": int(float(metadata.get("height") or 0.0)),
            },
            "audio_transcription": transcript,
            "keyframes_selected": keyframe_brief,
            "standard_sankalp_reference": STANDARD_SANKALP_STEPS,
            "analysis": llm_json,
            "budget_check": budget_check,
        }

        if keep_artifacts:
            result["artifacts_dir"] = str(artifacts_dir)

        return result
    finally:
        if created_temp_dir and not keep_artifacts:
            shutil.rmtree(artifacts_dir, ignore_errors=True)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Sankalp pooja video analyzer: keyframes + audio transcript + Together VLM comparison."
    )
    parser.add_argument(
        "--video",
        "--url",
        dest="video",
        required=True,
        help="Cloudinary video URL (or local video file path). You can pass --video or --url.",
    )
    parser.add_argument(
        "--event-description",
        default="Sankalp pooja event analysis",
        help="Short description of the Sankalp event context.",
    )
    parser.add_argument(
        "--model",
        default=None,
        help="Optional Together multimodal model ID. Default prefers Qwen/Qwen3-VL-8B-Instruct.",
    )
    parser.add_argument(
        "--transcribe-model",
        default=DEFAULT_TRANSCRIBE_MODEL,
        help="Together transcription model (default: openai/whisper-large-v3).",
    )
    parser.add_argument(
        "--frames",
        type=int,
        default=3,
        help="Number of keyframes sent to LLM (must be between 2 and 4).",
    )
    parser.add_argument(
        "--sample-every-sec",
        type=float,
        default=1.0,
        help="Sampling interval for candidate frames in seconds.",
    )
    parser.add_argument(
        "--max-candidates",
        type=int,
        default=60,
        help="Maximum candidate frames to evaluate before final keyframe selection.",
    )
    parser.add_argument(
        "--min-gap-sec",
        type=float,
        default=2.0,
        help="Minimum time gap in seconds between selected keyframes.",
    )
    parser.add_argument(
        "--max-tokens",
        type=int,
        default=420,
        help="Max completion tokens for multimodal analysis. Kept low for cost control.",
    )
    parser.add_argument(
        "--max-video-mb",
        type=int,
        default=120,
        help="Reject video downloads larger than this size in MB.",
    )
    parser.add_argument(
        "--budget-usd",
        type=float,
        default=2.0,
        help="Budget for estimated run count check.",
    )
    parser.add_argument(
        "--min-runs",
        type=int,
        default=5,
        help="Minimum successful runs expected within the budget.",
    )
    parser.add_argument(
        "--output",
        default="sankalp_result.json",
        help="Output JSON file path.",
    )
    parser.add_argument(
        "--max-models",
        type=int,
        default=120,
        help="Maximum models to print in console when --show-all-models is not used.",
    )
    parser.add_argument(
        "--show-all-models",
        action="store_true",
        help="Print all models returned by Together /models.",
    )
    parser.add_argument(
        "--workdir",
        default=None,
        help="Optional directory for intermediate files (video, audio, extracted frames).",
    )
    parser.add_argument(
        "--keep-artifacts",
        action="store_true",
        help="Keep downloaded video/audio/frame artifacts after run.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    video_input = (args.video or "").strip()
    if not video_input:
        print("ERROR: Please provide a non-empty --video (or --url) value.")
        return 1

    if args.frames < 2 or args.frames > 4:
        print("ERROR: --frames must be between 2 and 4.")
        return 1

    api_key = os.getenv("TOGETHER_API_KEY", "").strip()
    if not api_key:
        print("ERROR: TOGETHER_API_KEY is missing.")
        print("Set it in PowerShell:")
        print("$env:TOGETHER_API_KEY = \"your_api_key_here\"")
        return 1

    try:
        result = run_sankalp_pipeline(
            api_key=api_key,
            video_input=video_input,
            event_description=args.event_description,
            requested_model=args.model,
            transcribe_model=args.transcribe_model,
            frame_count=args.frames,
            sample_every_sec=max(0.2, float(args.sample_every_sec)),
            max_candidates=max(10, int(args.max_candidates)),
            min_gap_sec=max(0.1, float(args.min_gap_sec)),
            max_tokens=max(120, int(args.max_tokens)),
            max_video_mb=max(10, int(args.max_video_mb)),
            max_models=max(1, int(args.max_models)),
            show_all_models=bool(args.show_all_models),
            budget_usd=max(0.1, float(args.budget_usd)),
            min_runs_required=max(1, int(args.min_runs)),
            workdir=args.workdir,
            keep_artifacts=bool(args.keep_artifacts),
        )
    except PipelineError as exc:
        print(f"Pipeline error: {exc}")
        return 1
    except requests.RequestException as exc:
        print(f"Network error: {exc}")
        return 1
    except Exception as exc:
        print(f"Unexpected error: {exc}")
        return 1

    print("\nFinal JSON result")
    print(json.dumps(result, indent=2, ensure_ascii=True))

    output_path = Path(args.output).expanduser().resolve()
    with open(output_path, "w", encoding="utf-8") as fp:
        json.dump(result, fp, indent=2, ensure_ascii=True)
    print(f"\nSaved JSON to: {output_path}")

    budget_check = result.get("budget_check") or {}
    if not budget_check.get("passes_min_runs_requirement", True):
        print("WARNING: Estimated budget may be too low for the requested minimum run count.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
