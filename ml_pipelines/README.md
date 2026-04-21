# Together + Cloudinary VLM Pipeline (Puja Samagri)

This project runs an end-to-end pipeline:
1. Lists available Together serverless models in the console.
2. Takes a Cloudinary image URL (or webpage URL containing a Cloudinary image).
3. Sends the image to a VLM with a basic puja samagri + quality prompt.
4. Prints and stores the final result in JSON.

## 1) Install

```powershell
python -m pip install -r requirements.txt
```

## 2) Set API key

```powershell
$env:TOGETHER_API_KEY = "your_together_api_key"
```

## 3) Run

```powershell
python puja_vlm_pipeline.py --url "https://example.com/page-with-cloudinary-image"
```

Direct image test (URL or local path):

```powershell
python direct_image_test.py --image "C:\path\to\image.jpg"
```

```powershell
python direct_image_test.py --image "https://res.cloudinary.com/<cloud>/image/upload/v1234/sample.jpg"
```

Optional arguments:
- `--model` to force a specific Together model ID.
- `--output` to choose JSON output file path (default: `vlm_result.json`).
- `--max-models` to limit console model list output (default: 150).
- `--show-all-models` to print all models.

Notes:
- Auto-selection now prefers `Qwen/Qwen3-VL-8B-Instruct` for direct VLM analysis.
- If a selected model is dedicated-only (non-serverless), the script automatically retries other vision models.

Example with direct Cloudinary image URL:

```powershell
python puja_vlm_pipeline.py --url "https://res.cloudinary.com/<cloud>/image/upload/v1234/sample.jpg"
```

Example with explicit model:

```powershell
python puja_vlm_pipeline.py --url "https://res.cloudinary.com/<cloud>/image/upload/v1234/sample.jpg" --model "Qwen/Qwen2.5-VL-72B-Instruct"
```

## Output

- Console: JSON result
- File: `vlm_result.json` (or your `--output` path)

## Avahan Video Analysis

This script analyzes a Cloudinary video for Avahan pooja quality and compliance.

What it does:
1. Lists Together models in console.
2. Downloads video and extracts audio first.
3. Transcribes audio (Sanskrit/Hindi/other speech) with Together speech model.
4. Extracts keyframes using histogram, PCA, and SSIM novelty scoring.
5. Sends 2-4 selected frames + transcript to Together VLM.
6. Compares against a standard Avahan sample and returns compliance percentage.
7. Calculates budget estimate for minimum run count checks.

Run:

```powershell
python avahan.py --video "https://res.cloudinary.com/<cloud>/video/upload/v1234/avahan.mp4" --event-description "Ganesh avahan ritual" --frames 3 --budget-usd 2 --min-runs 5
```

Output:
- Console: structured JSON
- File: `avahan_result.json`

## Sankalp Video Analysis

This script follows the same flow as Avahan but is specialized for Sankalp.

What it additionally extracts:
1. Person/client name mentioned in mantra/transcript.
2. Sankalp reason/intention.
3. Evidence phrases used for name and reason extraction.

Run:

```powershell
python sankalp.py --url "https://res.cloudinary.com/<cloud>/video/upload/v1234/sankalp.mp4" --event-description "Sankalp before puja" --frames 3 --budget-usd 2 --min-runs 5
```

Output:
- Console: structured JSON
- File: `sankalp_result.json`
