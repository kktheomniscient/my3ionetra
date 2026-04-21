import argparse
import base64
import datetime
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import cv2
import imageio_ffmpeg
import numpy as np
import requests
from skimage.metrics import structural_similarity as ssim

from samgri import (
	PipelineError,
	build_model_attempt_order,
	choose_model,
	coerce_content_to_text,
	find_vision_like_models,
	is_non_serverless_error,
	list_together_models,
	parse_json_from_model_text,
	print_models_to_console,
)


TOGETHER_API_BASE = "https://api.together.xyz/v1"

DEFAULT_VISION_MODEL = "Qwen/Qwen3-VL-8B-Instruct"
DEFAULT_TRANSCRIBE_MODEL = "openai/whisper-large-v3"

STANDARD_AVAHAN_STEPS = [
	"Shuddhi and Sankalpa: self-purification and statement of devotional intent.",
	"Dhyana: brief meditation and visualization of the deity being invoked.",
	"Avahan Mantra: explicit invitation/calling of the deity to be present.",
	"Asana Samarpana: offering a symbolic seat to the deity.",
	"Padya Arghya Achamaniya: offering ritual water for welcome and respect.",
	"Gandha Pushpa Dhupa Deepa: fragrance, flowers, incense, and lamp offerings.",
	"Naivedya and Prarthana: food offering, gratitude, and concluding prayers.",
]


def build_headers(api_key: str) -> Dict[str, str]:
	return {
		"Authorization": f"Bearer {api_key}",
		"Content-Type": "application/json",
		"Accept": "application/json",
		"User-Agent": "avahan-video-pipeline/1.0",
	}


def get_model_pricing(models: List[Dict[str, Any]], model_name: str) -> Dict[str, float]:
	for model in models:
		if model.get("id") == model_name:
			pricing = model.get("pricing") or {}
			return {
				"input": float(pricing.get("input") or 0.0),
				"output": float(pricing.get("output") or 0.0),
			}
	return {"input": 0.0, "output": 0.0}


def download_video_to_file(video_input: str, output_path: Path, max_video_mb: int) -> Path:
	lower = video_input.lower().strip()
	if lower.startswith("http://") or lower.startswith("https://"):
		with requests.get(video_input, stream=True, timeout=180) as response:
			if response.status_code >= 400:
				raise PipelineError(
					f"Unable to download video. HTTP {response.status_code}: {response.text[:500]}"
				)

			content_length = response.headers.get("Content-Length")
			if content_length:
				size_mb = int(content_length) / (1024 * 1024)
				if size_mb > max_video_mb:
					raise PipelineError(
						f"Video size is {size_mb:.1f} MB which exceeds --max-video-mb={max_video_mb}."
					)

			downloaded = 0
			max_bytes = max_video_mb * 1024 * 1024
			with open(output_path, "wb") as fp:
				for chunk in response.iter_content(chunk_size=1024 * 1024):
					if not chunk:
						continue
					downloaded += len(chunk)
					if downloaded > max_bytes:
						raise PipelineError(
							f"Downloaded video exceeded --max-video-mb={max_video_mb}."
						)
					fp.write(chunk)

		return output_path

	src = Path(video_input).expanduser().resolve()
	if not src.exists() or not src.is_file():
		raise PipelineError(f"Video path does not exist or is not a file: {src}")

	shutil.copy2(src, output_path)
	return output_path


def get_video_metadata(video_path: Path) -> Dict[str, float]:
	capture = cv2.VideoCapture(str(video_path))
	if not capture.isOpened():
		raise PipelineError(f"Unable to open video: {video_path}")

	fps = float(capture.get(cv2.CAP_PROP_FPS) or 0.0)
	frame_count = float(capture.get(cv2.CAP_PROP_FRAME_COUNT) or 0.0)
	width = float(capture.get(cv2.CAP_PROP_FRAME_WIDTH) or 0.0)
	height = float(capture.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0.0)
	capture.release()

	if fps <= 0:
		fps = 25.0

	duration_sec = frame_count / fps if frame_count > 0 else 0.0
	return {
		"fps": fps,
		"frame_count": frame_count,
		"duration_sec": duration_sec,
		"width": width,
		"height": height,
	}


def extract_audio_wav(video_path: Path, audio_path: Path) -> Tuple[bool, str]:
	ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
	command = [
		ffmpeg_exe,
		"-y",
		"-i",
		str(video_path),
		"-vn",
		"-ac",
		"1",
		"-ar",
		"16000",
		"-acodec",
		"pcm_s16le",
		str(audio_path),
	]

	proc = subprocess.run(command, capture_output=True, text=True, check=False)
	if proc.returncode != 0:
		stderr = (proc.stderr or "").strip()
		# Handle videos with no audio track gracefully.
		if "stream" in stderr.lower() and "audio" in stderr.lower():
			return False, stderr
		return False, stderr[:1500]

	return True, ""


def get_wav_duration_seconds(audio_path: Path) -> float:
	try:
		ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
		command = [
			ffmpeg_exe,
			"-i",
			str(audio_path),
			"-f",
			"null",
			"-",
		]
		proc = subprocess.run(command, capture_output=True, text=True, check=False)
		text = (proc.stderr or "") + "\n" + (proc.stdout or "")
		marker = "Duration:"
		idx = text.find(marker)
		if idx == -1:
			return 0.0
		sub = text[idx + len(marker) : idx + len(marker) + 20].strip()
		# Format: hh:mm:ss.xx
		parts = sub.split(",")[0].strip().split(":")
		if len(parts) != 3:
			return 0.0
		hh = float(parts[0])
		mm = float(parts[1])
		ss = float(parts[2])
		return hh * 3600 + mm * 60 + ss
	except Exception:
		return 0.0


def transcribe_audio(
	api_key: str,
	audio_path: Path,
	transcribe_model: str,
) -> Dict[str, Any]:
	with open(audio_path, "rb") as fp:
		files = {
			"file": (audio_path.name, fp, "audio/wav"),
		}
		data = {
			"model": transcribe_model,
		}
		headers = {
			"Authorization": f"Bearer {api_key}",
			"Accept": "application/json",
		}
		response = requests.post(
			f"{TOGETHER_API_BASE}/audio/transcriptions",
			headers=headers,
			files=files,
			data=data,
			timeout=300,
		)

	if response.status_code >= 400:
		raise PipelineError(
			f"Audio transcription failed: HTTP {response.status_code} - {response.text}"
		)

	payload = response.json()
	return {
		"id": payload.get("id"),
		"language": payload.get("language") or "unknown",
		"duration": payload.get("duration") or 0,
		"text": (payload.get("text") or "").strip(),
	}


def frame_histogram_vector(frame_bgr: np.ndarray) -> np.ndarray:
	hist_parts: List[np.ndarray] = []
	for channel in range(3):
		hist = cv2.calcHist([frame_bgr], [channel], None, [16], [0, 256]).flatten()
		hist = hist.astype(np.float32)
		norm = float(np.linalg.norm(hist))
		if norm > 1e-8:
			hist = hist / norm
		hist_parts.append(hist)
	return np.concatenate(hist_parts).astype(np.float32)


def normalize_list(values: List[float]) -> List[float]:
	if not values:
		return []
	arr = np.array(values, dtype=np.float32)
	low = float(arr.min())
	high = float(arr.max())
	if high - low < 1e-8:
		return [0.0 for _ in values]
	out = (arr - low) / (high - low)
	return [float(x) for x in out]


def sample_video_frames(
	video_path: Path,
	frames_dir: Path,
	sample_every_sec: float,
	max_candidates: int,
) -> Tuple[List[Dict[str, Any]], Dict[str, float]]:
	metadata = get_video_metadata(video_path)
	fps = metadata["fps"]
	sample_interval = max(1, int(round(fps * max(0.2, sample_every_sec))))

	capture = cv2.VideoCapture(str(video_path))
	if not capture.isOpened():
		raise PipelineError(f"Unable to open video for frame extraction: {video_path}")

	candidates: List[Dict[str, Any]] = []
	frame_index = 0

	while len(candidates) < max(2, max_candidates):
		ok, frame = capture.read()
		if not ok:
			break

		if frame_index % sample_interval != 0:
			frame_index += 1
			continue

		ts = frame_index / fps
		img_path = frames_dir / f"candidate_{len(candidates):03d}.jpg"
		cv2.imwrite(str(img_path), frame)

		tiny = cv2.resize(frame, (224, 224), interpolation=cv2.INTER_AREA)
		gray = cv2.cvtColor(tiny, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0

		candidates.append(
			{
				"frame_index": frame_index,
				"timestamp_sec": float(ts),
				"image_path": img_path,
				"hist": frame_histogram_vector(tiny),
				"gray": gray,
				"pca": np.zeros(1, dtype=np.float32),
				"hist_delta": 0.0,
				"pca_delta": 0.0,
				"ssim_delta": 0.0,
				"novelty_score": 0.0,
			}
		)

		frame_index += 1

	capture.release()
	if len(candidates) < 2:
		raise PipelineError("Not enough frames extracted from video.")

	return candidates, metadata


def add_pca_features(candidates: List[Dict[str, Any]], pca_components: int) -> None:
	matrix = np.stack([c["gray"].reshape(-1) for c in candidates], axis=0)
	matrix = matrix.astype(np.float32)

	centered = matrix - np.mean(matrix, axis=0, keepdims=True)
	_, _, vt = np.linalg.svd(centered, full_matrices=False)

	components = max(1, min(pca_components, vt.shape[0]))
	basis = vt[:components].T
	projections = centered @ basis

	for idx, candidate in enumerate(candidates):
		candidate["pca"] = projections[idx].astype(np.float32)


def score_keyframe_novelty(candidates: List[Dict[str, Any]]) -> None:
	hist_deltas: List[float] = [0.0]
	pca_deltas: List[float] = [0.0]
	ssim_deltas: List[float] = [0.0]

	for idx in range(1, len(candidates)):
		curr = candidates[idx]
		prev = candidates[idx - 1]

		hist_delta = float(np.linalg.norm(curr["hist"] - prev["hist"]))
		pca_delta = float(np.linalg.norm(curr["pca"] - prev["pca"]))
		ssim_delta = float(1.0 - ssim(prev["gray"], curr["gray"], data_range=1.0))

		hist_deltas.append(max(hist_delta, 0.0))
		pca_deltas.append(max(pca_delta, 0.0))
		ssim_deltas.append(max(ssim_delta, 0.0))

	hist_norm = normalize_list(hist_deltas)
	pca_norm = normalize_list(pca_deltas)
	ssim_norm = normalize_list(ssim_deltas)

	for idx, candidate in enumerate(candidates):
		candidate["hist_delta"] = hist_deltas[idx]
		candidate["pca_delta"] = pca_deltas[idx]
		candidate["ssim_delta"] = ssim_deltas[idx]
		candidate["novelty_score"] = float(
			0.4 * hist_norm[idx] + 0.3 * pca_norm[idx] + 0.3 * ssim_norm[idx]
		)


def pick_keyframes(
	candidates: List[Dict[str, Any]],
	frame_count: int,
	min_gap_sec: float,
) -> List[Dict[str, Any]]:
	if len(candidates) <= frame_count:
		return sorted(candidates, key=lambda x: x["timestamp_sec"])

	selected: List[Dict[str, Any]] = [candidates[0]]
	ordered = sorted(candidates[1:], key=lambda x: x["novelty_score"], reverse=True)

	for candidate in ordered:
		far_enough = all(
			abs(candidate["timestamp_sec"] - keep["timestamp_sec"]) >= min_gap_sec
			for keep in selected
		)
		if not far_enough:
			continue
		selected.append(candidate)
		if len(selected) >= frame_count:
			break

	if len(selected) < frame_count:
		for candidate in sorted(candidates, key=lambda x: x["timestamp_sec"]):
			if candidate in selected:
				continue
			selected.append(candidate)
			if len(selected) >= frame_count:
				break

	selected = sorted(selected, key=lambda x: x["timestamp_sec"])
	return selected[:frame_count]


def image_path_to_data_url(image_path: Path) -> str:
	raw = image_path.read_bytes()
	encoded = base64.b64encode(raw).decode("ascii")
	return f"data:image/jpeg;base64,{encoded}"


def call_multimodal_chat(
	api_key: str,
	model_name: str,
	prompt: str,
	image_data_urls: List[str],
	max_tokens: int,
) -> Dict[str, Any]:
	content: List[Dict[str, Any]] = [{"type": "text", "text": prompt}]
	for data_url in image_data_urls:
		content.append({"type": "image_url", "image_url": {"url": data_url}})

	payload: Dict[str, Any] = {
		"model": model_name,
		"messages": [
			{
				"role": "user",
				"content": content,
			}
		],
		"temperature": 0.0,
		"max_tokens": max_tokens,
		"response_format": {"type": "json_object"},
	}

	response = requests.post(
		f"{TOGETHER_API_BASE}/chat/completions",
		headers=build_headers(api_key),
		json=payload,
		timeout=300,
	)

	if response.status_code >= 400 and "response_format" in response.text.lower():
		payload.pop("response_format", None)
		response = requests.post(
			f"{TOGETHER_API_BASE}/chat/completions",
			headers=build_headers(api_key),
			json=payload,
			timeout=300,
		)

	if response.status_code >= 400:
		raise PipelineError(
			f"Multimodal VLM call failed: HTTP {response.status_code} - {response.text}"
		)

	return response.json()


def call_multimodal_with_fallback(
	api_key: str,
	model_attempt_order: List[str],
	prompt: str,
	image_data_urls: List[str],
	max_tokens: int,
) -> Tuple[str, Dict[str, Any]]:
	if not model_attempt_order:
		raise PipelineError("No candidate models available for multimodal analysis.")

	last_error: Optional[PipelineError] = None

	for idx, candidate in enumerate(model_attempt_order, start=1):
		print(f"Trying model {idx}/{len(model_attempt_order)}: {candidate}")
		try:
			completion = call_multimodal_chat(
				api_key=api_key,
				model_name=candidate,
				prompt=prompt,
				image_data_urls=image_data_urls,
				max_tokens=max_tokens,
			)
			return candidate, completion
		except PipelineError as exc:
			if is_non_serverless_error(str(exc)):
				print("Model unavailable in serverless mode, trying next candidate...")
				last_error = exc
				continue
			raise

	if last_error:
		raise last_error
	raise PipelineError("All multimodal model attempts failed.")


def estimate_chat_cost_usd(usage: Dict[str, Any], pricing: Dict[str, float]) -> float:
	prompt_tokens = float(usage.get("prompt_tokens") or 0)
	completion_tokens = float(usage.get("completion_tokens") or 0)

	return (
		(prompt_tokens * pricing.get("input", 0.0)) / 1_000_000.0
		+ (completion_tokens * pricing.get("output", 0.0)) / 1_000_000.0
	)


def estimate_transcribe_cost_usd(
	transcript_text: str,
	duration_sec: float,
	pricing: Dict[str, float],
) -> float:
	# Together transcription response does not include usage tokens. Use conservative estimates.
	estimated_input_tokens = max(200, int(duration_sec * 50))
	estimated_output_tokens = max(50, int(len(transcript_text) / 4))

	return (
		(estimated_input_tokens * pricing.get("input", 0.0)) / 1_000_000.0
		+ (estimated_output_tokens * pricing.get("output", 0.0)) / 1_000_000.0
	)


def build_avahan_prompt(
	event_description: str,
	transcript_text: str,
	transcript_language: str,
	video_duration_sec: float,
	keyframe_brief: List[Dict[str, Any]],
) -> str:
	steps_text = "\n".join([f"{idx + 1}. {step}" for idx, step in enumerate(STANDARD_AVAHAN_STEPS)])
	keyframe_text = json.dumps(keyframe_brief, ensure_ascii=True)

	return f"""You are an expert in Hindu ritual analysis focused on Avahan (invocation of deity).

User event description:
{event_description}

Audio transcript language hint: {transcript_language}
Audio transcript:
{transcript_text}

Video duration seconds: {video_duration_sec:.2f}
Keyframe metadata:
{keyframe_text}

Standard Avahan reference steps:
{steps_text}

Task:
- Analyze visual frames + transcript jointly.
- Detect whether Avahan (calling/invoking deity) is present.
- Compare observed ritual against the standard Avahan reference.
- Compute overall compliance percentage from 0 to 100.
- Explain evidence briefly and practically.
- If Sanskrit mantra appears, provide English interpretation of meaning/intention.

Return ONLY valid JSON with this exact schema:
{{
  "event_summary": "string",
  "audio_analysis": {{
	"detected_language": "string",
	"possible_sanskrit_or_mantra_lines": ["string"],
	"english_interpretation": "string",
	"avahan_calling_indicators": ["string"]
  }},
  "visual_analysis": {{
	"detected_ritual_actions": ["string"],
	"key_evidence": ["string"]
  }},
  "comparison_with_standard_avahan": {{
	"matched_steps": [
	  {{
		"step": "string",
		"status": "matched|partial|missing",
		"evidence": "string",
		"score_percent": 0
	  }}
	],
	"missing_steps": ["string"],
	"overall_avahan_compliance_percent": 0,
	"confidence": 0.0
  }},
  "practical_improvements": ["string"]
}}

Rules:
- No markdown.
- No keys outside schema.
- confidence must be between 0 and 1.
- overall_avahan_compliance_percent must be integer 0-100.
"""


def run_avahan_pipeline(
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
		artifacts_dir = Path(tempfile.mkdtemp(prefix="avahan_pipeline_"))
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

		prompt = build_avahan_prompt(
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
			"standard_avahan_reference": STANDARD_AVAHAN_STEPS,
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
		description="Avahan pooja video analyzer: keyframes + audio transcript + Together VLM comparison."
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
		default="Avahan pooja event analysis",
		help="Short description of the event context provided by user.",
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
		default="avahan_result.json",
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
		result = run_avahan_pipeline(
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
