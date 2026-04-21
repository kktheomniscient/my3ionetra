# my3ioNetra Monorepo

Comprehensive repository guide for the current implementation.

## 1. What This Repository Contains

This repo implements a multi-surface puja operations platform with:

- A FastAPI backend for auth, profile management, puja records, media upload, and ritual analysis.
- A React + Vite web frontend for landing, auth, temple dashboard, and admin dashboard.
- A React Native (Expo) mobile app for partner and customer workflows.
- Python ML scripts for image and video ritual analysis using Together AI APIs.

It is a practical prototype / evolving product, not yet a fully production-hardened system.

## 2. Repository Layout

```text
.
|- README.md                         # this file
|- plan.md                           # product/vision document
|- temp.py                           # WhatsApp webhook prototype (Flask)
|- backend/
|  |- main.py                        # FastAPI app
|  |- requirements.txt
|  |- .env.example
|  |- test_upload.txt                # sample upload file
|  |- test_video.mp4                 # sample video
|- frontend/
|  |- package.json
|  |- vite.config.js
|  |- eslint.config.js
|  |- .env.example
|  |- src/
|  |  |- App.jsx
|  |  |- apiConfig.js
|  |  |- supabaseClient.js
|  |  |- context/AuthContext.jsx
|  |  |- pages/*.jsx
|  |- public/
|     |- manifest.json
|     |- manifest.webmanifest
|     |- assets/model/...            # 3D model used on landing page
|- mobile/
|  |- App.js
|  |- app.json
|  |- package.json
|  |- .env.example
|  |- src/
|     |- config.js
|     |- i18n.js
|     |- theme/index.js
|     |- screens/*.js
|- ml_pipelines/
   |- samgri.py                      # image analysis pipeline
   |- direct_image_test.py           # local/URL direct image test
   |- avahan.py                      # video + transcript + keyframe analysis
   |- sankalp.py                     # sankalp-specific video analysis
   |- requirements.txt
   |- README.md
```

## 3. Current Stack (As Implemented)

## Backend

- Python FastAPI
- Supabase Python client
- Cloudinary uploader
- Pydantic models

## Frontend

- React 19 + Vite 7
- React Router
- Framer Motion
- react-three-fiber / drei / three
- Supabase JS client
- PWA plugin configured in Vite

## Mobile

- React Native 0.81 + Expo 54
- i18next with English/Hindi/Marathi
- Expo Speech, Expo Location, Expo Image Picker

## ML Pipelines

- Python scripts (requests, OpenCV, NumPy, scikit-image)
- Together API for VLM + transcription
- FFmpeg via imageio-ffmpeg

## 4. Architecture And Flow

## 4.1 Core application flow

1. User authenticates (web or mobile) against Supabase auth.
2. App calls backend endpoints for profile and puja operations.
3. Partner uploads step videos to backend.
4. Backend uploads media to Cloudinary and stores URLs in Supabase table fields.
5. App requests per-step analysis from backend.
6. Backend tries DB-backed ritual analysis; falls back to realistic defaults if no analysis rows are found.

## 4.2 ML pipeline flow

1. Script lists Together models.
2. Script chooses a vision-capable model (with fallback ordering).
3. For video scripts: download video, extract audio, transcribe, sample keyframes, compute novelty scores.
4. Send prompt + frames (+ transcript) to Together multimodal endpoint.
5. Normalize and store JSON output.

## 5. Backend API

Base URL in local dev is typically: `http://localhost:8000`

## 5.1 Auth

- `POST /auth/signup`
  - Body: `email`, `password`, optional `name`, optional `role`
  - Uses Supabase auth sign-up
- `POST /auth/login`
  - Body: `email`, `password`
  - Uses Supabase auth password login

## 5.2 Profile

- `GET /profiles/all_partners`
  - Returns all rows from `profiles` table (name is misleading; no role filter applied).
- `GET /profiles/{user_id}`
  - Validates UUID format.
  - Returns first matching profile or a fallback object.
- `PATCH /profiles/{user_id}`
  - Updates profile fields using partial payload.

## 5.3 Puja core

- `GET /pujas?customer_id=<uuid_optional>`
  - Returns pujas (newest first) with related customer profile name join.
- `POST /pujas`
  - Inserts puja row.
- `POST /pujas/ensure`
  - Finds existing puja by `(customer_id, name)` or creates a new one.
- `PATCH /pujas/{id}`
  - Generic puja partial update.

## 5.4 Video upload and analysis

- `POST /pujas/{id}/video/{step_id}`
  - `step_id` must be one of: `avahan`, `sankalp`, `havan`, `aarti`, `prasad`
  - Accepts multipart field `file`
  - Uploads to Cloudinary folder `pujas`
  - Updates puja column `video_<step_id>`
  - Upload-size middleware blocks requests over 500 MB for video routes
- `GET /pujas/{puja_id}/analysis/{step_id}`
  - Returns step-specific structured analysis
  - Pulls from analysis tables when available
  - Returns fallback default analysis if analysis records are unavailable

## 6. Expected Supabase Data Model (From Code Usage)

At minimum, backend and apps expect these tables/fields.

## 6.1 `profiles`

Likely fields used:

- `id` (uuid)
- `email`
- `name`
- `role`
- `phone`
- `experience`
- `gotra`
- `nakshatra`
- `birthday`
- `sankalp`
- `updated_at`

## 6.2 `pujas`

Likely fields used:

- `id` (uuid)
- `customer_id` (uuid)
- `name`
- `puja_type`
- `scheduled_at`
- `gotra`
- `sankalp`
- `nakshatra`
- `birthday`
- `status`
- `created_at`
- `video_avahan`
- `video_sankalp`
- `video_havan`
- `video_aarti`
- `video_prasad`

## 6.3 Optional analysis tables (for rich per-step analysis)

Queried by `variation_id` relationship:

- `pooja_events`
- `detected_items`
- `missing_items`
- `deities_invoked`
- `mantra_lines`
- `instruments_detected`
- `hygiene_check`
- `fire_safety_check`
- `lamp_details`
- `prasad_items`
- `ritual_indicators`
- `analysis_details`
- `musical_elements`

If these are missing, endpoint still responds using fallback defaults.

## 7. Frontend Web App

## 7.1 Main routes

- `/` landing page with 3D model and marketing sections
- `/login` combined login portal selector
- `/user-login` temple user login
- `/admin-login` admin login
- `/signup` signup form
- `/temple-dashboard` protected for role `user`
- `/admin-dashboard` protected for role `admin`

## 7.2 Important implementation notes

- API base URL is derived from `VITE_API_URL` or runtime host fallback in `src/apiConfig.js`.
- Supabase auth context exists in `src/context/AuthContext.jsx`.
- `TempleDashboard.jsx` and `AdminDashboard.jsx` currently instantiate Supabase with hardcoded URL/anon key constants.
- Vite dev server is pinned to port `5174` with `strictPort: true`.
- PWA plugin is configured in `vite.config.js`.

## 8. Mobile App

## 8.1 Navigation/state model

Mobile uses stateful routing in `App.js` (not React Navigation):

- `HOME` -> `ROLE_SELECT` -> `AUTH_FORM` -> `GUIDE` -> (`CUSTOMER_APP` or `PARTNER_APP`)

## 8.2 Screen coverage

- Home / role selection / auth
- Customer dashboard, profile, puja creation, order details
- Partner dashboard, profile, transactions, order details
- Setup guide with speech playback
- Pandit live checklist prototype

## 8.3 Localization

- Languages in `src/i18n.js`: English (`en`), Hindi (`hi`), Marathi (`mr`)
- Language choice persisted via AsyncStorage

## 8.4 API base URL

- Mobile currently uses hardcoded `API_URL` in `mobile/src/config.js`.
- Update this before running on your own network/device.

## 9. ML Pipelines

All scripts are under `ml_pipelines/`.

## 9.1 Environment

Required variable:

- `TOGETHER_API_KEY`

Install:

```bash
cd ml_pipelines
python -m pip install -r requirements.txt
```

## 9.2 Scripts

- `samgri.py`
  - Input: URL (`--url`) to image or page with image
  - Output: `vlm_result.json` by default
- `direct_image_test.py`
  - Input: direct image URL or local file (`--image`)
  - Output: `direct_image_result.json` by default
- `avahan.py`
  - Input: video URL/local path (`--video`)
  - Output: `avahan_result.json`
  - Includes transcript + keyframe extraction + budget estimate
- `sankalp.py`
  - Input: video URL/local path (`--video`)
  - Output: `sankalp_result.json`
  - Extracts name/reason/gotra cues where possible

## 10. Environment Variables

## 10.1 Backend (`backend/.env`)

Use `backend/.env.example` as template:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_SECURE` (default true)
- `CORS_ALLOW_ORIGINS` (comma-separated, default `*`)
- `PORT` (default `8000`)

## 10.2 Frontend (`frontend/.env`)

Use `frontend/.env.example`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- Optional: `VITE_API_URL`

## 10.3 Mobile (`mobile/.env.example`)

Contains `EXPO_PUBLIC_API_URL` example, but current app reads `mobile/src/config.js` directly.

## 11. Local Development Quick Start

## 11.1 Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## 11.2 Frontend

```bash
cd frontend
npm install
npm run dev
```

Open: `http://localhost:5174`

## 11.3 Mobile (Expo)

```bash
cd mobile
npm install
npm start
```

Before launching on device/emulator, set correct backend host in `mobile/src/config.js`.

## 11.4 ML scripts

```bash
cd ml_pipelines
python -m pip install -r requirements.txt
# Example
python direct_image_test.py --image "https://example.com/image.jpg"
```

## 12. WhatsApp Prototype (`temp.py`)

`temp.py` is a separate Flask webhook prototype for WhatsApp-style conversational flows (login/signup/profile updates/puja summary + LLM fallback).

Notes:

- It is not integrated into `backend/main.py`.
- It expects additional env variables and clients (WAHA/OpenAI/Supabase) to be configured.
- Treat it as experimental/legacy utility unless intentionally revived.

## 13. Security And Production Hardening Checklist

Before production usage:

1. Remove hardcoded Supabase anon keys from frontend dashboard files and move to env variables.
2. Replace mobile hardcoded API URL with environment-driven config.
3. Lock CORS origins (do not use `*` in production).
4. Add auth/role verification at backend API layer (not only client-side checks).
5. Add structured logging, request IDs, and error monitoring.
6. Add migration scripts/schema definitions for Supabase tables.
7. Add automated tests (backend API tests, frontend unit tests, mobile integration tests).
8. Validate and sanitize file uploads and content types more strictly.

## 14. Useful Commands Reference

```bash
# Frontend lint
cd frontend && npm run lint

# Frontend build
cd frontend && npm run build

# Backend run
cd backend && uvicorn main:app --reload

# Mobile start
cd mobile && npm start

# ML sample runs
cd ml_pipelines && python samgri.py --url "https://example.com"
cd ml_pipelines && python avahan.py --video "https://example.com/video.mp4"
cd ml_pipelines && python sankalp.py --video "https://example.com/video.mp4"
```
