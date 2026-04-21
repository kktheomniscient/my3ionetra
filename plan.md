# 3i Onetra — Puja Fulfillment ERP
## Product Plan v1.0 — Built for Shlok

> **Point of view:** This ERP is designed from the ground up for two primary operators — the **Pandit** (the person physically executing the puja) and the **Temple Owner/Manager** (the administrative head of the temple partner entity, in this case 3i Onetra). Every feature, every screen, every data model decision reflects what these two users need to do their jobs without friction.

---

## 0. Context: Who Is 3i Onetra?

3i Onetra (`my3ionetra.com`) is a spiritual services platform that connects devotees with temples and pandits for personalized pujas — performed either at the temple, at home, or virtually. The platform processes puja bookings at scale, routes them to temple partners, and expects verified proof of fulfillment.

The ERP sits **between the booking platform and the execution layer**. It is the operating system that temple partners (like 3i Onetra's own temple) use internally to manage, execute, and document every puja order they receive.

**The ERP is NOT the customer-facing booking app.** It is the internal operations tool — the backend of the operation that customers never see but always feel.

---

## 1. Core Problem This ERP Solves

| Pain Point | Who Feels It | Current State |
|---|---|---|
| Orders arrive via WhatsApp/call | Temple Owner | Zero structure |
| Pandit doesn't know customer details | Pandit | Manual briefing each time |
| No checklist per puja type | Pandit | Memory-based execution |
| Video proof is informal | Temple Owner | WhatsApp forwards |
| No quality control on submissions | Platform | Reactive fraud checks |
| Partner gets no performance data | Temple Owner | Blind operation |
| Pandit availability unknown | Temple Owner | Phone calls to coordinate |

The ERP eliminates every one of these through structured digital workflows with AI assistance layered on top — not to replace the pandit, but to make the ERP smarter around him.

---

## 2. User Roles (ERP-Internal Only)

### Role 1 — Temple Owner / Manager
The administrative head. Manages the temple's relationship with the platform. Sees all orders, assigns pandits, monitors quality, tracks revenue, reviews AI flags.

**Device profile:** Tablet (preferred), mobile. Stable WiFi in temple office.

**Technical literacy:** Moderate. Comfortable with dashboards, forms. Not a developer.

### Role 2 — Pandit
The executor. Receives assigned orders, follows the checklist, records and submits the ritual proof. Needs a frictionless mobile-first experience that works even in poor connectivity.

**Device profile:** Android mobile (budget to mid-range). Spotty connectivity possible. Hands busy during ritual.

**Technical literacy:** Low-to-moderate. Needs large tap targets, voice, regional language.

### Role 3 — Platform Admin (3i Onetra Central)
Oversees all temple partners. Manages fraud, quality, payouts, analytics across all partners.

**Device profile:** Desktop/laptop. Full connectivity.

**Technical literacy:** High.

### Role 4 — Customer (Read-Only ERP Output)
Does not use the ERP directly. Receives output from it — status notifications, completion proof, downloadable certificate.

---

## 3. Tech Stack — Full Specification

### 3.1 Mobile App (Pandit + Temple Owner)

| Layer | Choice | Reason |
|---|---|---|
| Framework | React Native (Expo SDK 52) | Single codebase, iOS + Android, OTA updates |
| Navigation | Expo Router v3 (file-based) | Role-based route trees, deep linking |
| UI Library | NativeWind v4 + custom design tokens | Tailwind on native, consistent across screens |
| Animation | React Native Reanimated 3 + Skia | GPU-accelerated, smooth on budget Android |
| State | Zustand + React Query (TanStack Query v5) | Local state + server state separation |
| Offline DB | WatermelonDB (SQLite) | Full offline-first, sync-ready, reactive |
| Sync Engine | Custom delta sync over REST | WatermelonDB pull/push with server timestamps |
| Media | Expo Camera + Expo AV | In-app recording, playback |
| Upload | expo-file-system + background task | Queue uploads, retry on reconnect |
| Auth | Expo SecureStore + JWT + biometric | Local token storage, fingerprint unlock |
| Push | Expo Notifications (FCM/APNs) | Background order alerts |
| Voice/TTS | Expo Speech + react-native-tts | Hands-free guidance for pandit |
| Language | i18next + react-i18next | Runtime language switching |
| Edge devices | Hermes JS engine (default in Expo) | Optimised for low-RAM Android |

### 3.2 Admin Web Dashboard (Temple Owner extended + Platform Admin)

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 (App Router) | SSR for fast dashboards, same team/language |
| UI | shadcn/ui + Tailwind CSS | Production-grade component library |
| Charts | Recharts | Lightweight, composable |
| Tables | TanStack Table v8 | Virtual scrolling for large order lists |
| State | Zustand + TanStack Query | Same pattern as mobile |
| Auth | NextAuth.js v5 | Session management, role middleware |

### 3.3 Backend

| Layer | Choice | Reason |
|---|---|---|
| Runtime | Node.js 22 LTS | Same language as frontend |
| Framework | Fastify v5 | 2x faster than Express, schema-first |
| Language | TypeScript (strict mode) | Type safety across all 4 user roles |
| ORM | Prisma v5 | Schema-as-code, typed queries, migrations |
| Database | PostgreSQL 16 | ACID transactions for order state machine |
| Cache | Redis 7 | Sessions, rate limiting, job queues |
| Queue | BullMQ (on Redis) | Async video processing, notifications |
| File Storage | AWS S3 (or Cloudflare R2) | Video, PDFs, thumbnails |
| Realtime | Socket.IO | Live order status push to dashboard |
| API Docs | Swagger (fastify-swagger) | Auto-generated from schema |
| Validation | Zod | Runtime schema validation, shared with frontend |

### 3.4 AI/ML Layer (Fastapi sidecar — Python)

| Component | Tool | Purpose |
|---|---|---|
| Video analysis | YOLOv8 (Ultralytics) | Object detection — ritual items present |
| Pose detection | MediaPipe Holistic | Mudra detection, hand position |
| Audio transcription | OpenAI Whisper (local) | Mantra/speech to text |
| Fraud detection | imagehash + perceptual hash | Duplicate video detection |
| Language model | Ollama (llama3) / OpenAI API | Checklist generation, smart summaries |
| Serving | FastAPI + Uvicorn | Async model serving |
| Job execution | Celery + Redis | Async video analysis pipeline |

### 3.5 Infrastructure

| Layer | Choice |
|---|---|
| Containerisation | Docker + Docker Compose (dev), ECS Fargate (prod) |
| CI/CD | GitHub Actions → ECR → ECS |
| Monitoring | Sentry (errors) + Grafana + Prometheus (metrics) |
| Secrets | AWS Secrets Manager |
| CDN | CloudFront (for S3 video/PDF delivery) |
| DNS/SSL | AWS ACM + Route53 |
| Monorepo | Turborepo (apps/mobile, apps/web, apps/api, packages/shared) |

---

## 4. Database Schema — All Tables

### 4.1 Core Entities

```prisma
// ─── ENUMS ───────────────────────────────────────────

enum Role {
  PLATFORM_ADMIN
  TEMPLE_OWNER
  PANDIT
  CUSTOMER
}

enum OrderStatus {
  PENDING           // just created by platform
  PARTNER_ACCEPTED  // temple owner acknowledged
  PANDIT_ASSIGNED   // owner assigned a pandit
  CHECKLIST_READY   // AI checklist generated
  IN_PROGRESS       // pandit started execution
  VIDEO_SUBMITTED   // proof uploaded
  AI_UNDER_REVIEW   // AI scoring in progress
  MANUAL_REVIEW     // flagged for human inspection
  APPROVED          // AI or admin approved
  COMPLETED         // certificate sent to customer
  REJECTED          // resubmission needed
  CANCELLED         // order cancelled
}

enum VerificationStatus {
  PENDING
  PROCESSING
  APPROVED
  REJECTED
  MANUAL_REVIEW
}

enum NotificationChannel {
  PUSH
  SMS
  EMAIL
  IN_APP
}

enum PayoutStatus {
  PENDING
  PROCESSING
  PAID
  FAILED
}

// ─── USERS ───────────────────────────────────────────

model User {
  id             String         @id @default(uuid())
  name           String
  phone          String         @unique
  email          String?        @unique
  role           Role
  hashedPassword String
  languagePref   String         @default("hi") // hi, en, ta, te, kn, mr, bn, gu, pa, or, ml, as
  profilePhotoUrl String?
  isVerified     Boolean        @default(false)
  isActive       Boolean        @default(true)
  lastLoginAt    DateTime?
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt

  templePartner  TemplePartner?
  pandit         Pandit?
  customer       Customer?
  notifications  Notification[]
  auditLogs      AuditLog[]
}

// ─── TEMPLE PARTNER ───────────────────────────────────

model TemplePartner {
  id              String       @id @default(uuid())
  userId          String       @unique
  templeName      String
  gstin           String?      @unique
  panNumber       String?
  address         String
  city            String
  state           String
  pincode         String
  latitude        Float?
  longitude       Float?
  bankAccountNo   String?
  bankIfsc        String?
  accountName     String?
  rating          Float        @default(0)
  totalOrdersServed Int        @default(0)
  commissionRate  Float        @default(0.15) // platform takes 15%
  status          String       @default("ACTIVE") // ACTIVE, SUSPENDED, PENDING_KYC
  onboardedAt     DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  user            User         @relation(fields: [userId], references: [id])
  pandits         Pandit[]
  orders          PujaOrder[]
  payouts         Payout[]
}

// ─── PANDIT ───────────────────────────────────────────

model Pandit {
  id              String        @id @default(uuid())
  userId          String        @unique
  partnerId       String
  employeeCode    String?       @unique
  specializations String[]      // ["Ganesh Puja", "Satyanarayan", "Griha Pravesh"]
  languages       String[]      // ["hi", "mr", "kn", "ta", "te", "bn", "gu", "pa", "or", "ml"]
  experienceYears Int           @default(0)
  rating          Float         @default(0)
  totalOrdersDone Int           @default(0)
  isAvailable     Boolean       @default(true)
  biometricHash   String?       // for identity verification
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  user            User          @relation(fields: [userId], references: [id])
  partner         TemplePartner @relation(fields: [partnerId], references: [id])
  orders          PujaOrder[]
  availability    PanditAvailability[]
  ratings         Rating[]
}

model PanditAvailability {
  id        String   @id @default(uuid())
  panditId  String
  date      DateTime @db.Date
  slots     Json     // [{ start: "09:00", end: "11:00", isBooked: false }]
  pandit    Pandit   @relation(fields: [panditId], references: [id])
}

// ─── CUSTOMER ─────────────────────────────────────────

model Customer {
  id          String      @id @default(uuid())
  userId      String      @unique
  gotra       String?
  nakshatra   String?
  rashi       String?
  dob         DateTime?   @db.Date
  city        String?
  savedSankalpTemplates Json? // pre-filled sankalp text blocks
  createdAt   DateTime    @default(now())

  user        User        @relation(fields: [userId], references: [id])
  orders      PujaOrder[]
}

// ─── PUJA TYPE MASTER ─────────────────────────────────

model PujaType {
  id                String          @id @default(uuid())
  name              String          @unique
  nameHindi         String?
  tradition         String          // "Shaiva", "Vaishnava", "Shakta", "Smartha"
  durationMinutes   Int
  description       String?
  requiredItems     String[]        // ["Diya", "Flowers", "Coconut"]
  basePrice         Float
  isActive          Boolean         @default(true)
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  checklistItems    ChecklistItem[]
  orders            PujaOrder[]
}

// ─── CHECKLIST MASTER ─────────────────────────────────

model ChecklistItem {
  id            String   @id @default(uuid())
  pujaTypeId    String
  stepNumber    Int
  title         String
  titleHindi    String?
  titleRegional Json?    // { "ta": "...", "te": "...", "kn": "...", "bn": "...", "gu": "...", "pa": "...", "or": "...", "ml": "...", "as": "...", "ur": "..." }
  description   String?
  isMandatory   Boolean  @default(true)
  estimatedMins Int      @default(5)
  audioGuideUrl String?  // pre-recorded audio instruction
  createdAt     DateTime @default(now())

  pujaType      PujaType         @relation(fields: [pujaTypeId], references: [id])
  orderItems    OrderChecklist[]

  @@unique([pujaTypeId, stepNumber])
}

// ─── PUJA ORDER (CORE TABLE) ──────────────────────────

model PujaOrder {
  id                  String          @id @default(uuid())
  orderCode           String          @unique // ORD-2024-001234
  platformOrderRef    String?         @unique // external booking ID from 3i Onetra platform
  customerId          String
  partnerId           String
  panditId            String?
  pujaTypeId          String

  status              OrderStatus     @default(PENDING)
  priority            String          @default("NORMAL") // URGENT, HIGH, NORMAL, LOW

  // Customer ritual details (captured per order, not from profile)
  customerName        String
  customerGotra       String?
  customerNakshatra   String?
  customerSankalp     String?         // full sankalp text
  customerDob         DateTime?       @db.Date
  specialInstructions String?

  // Scheduling
  scheduledAt         DateTime
  estimatedEndAt      DateTime?
  startedAt           DateTime?
  completedAt         DateTime?

  // Financials
  amountPaid          Float
  partnerShare        Float?          // computed after commission
  payoutId            String?

  // Deliverables
  certificateUrl      String?
  certificateGeneratedAt DateTime?

  createdAt           DateTime        @default(now())
  updatedAt           DateTime        @updatedAt

  customer            Customer        @relation(fields: [customerId], references: [id])
  partner             TemplePartner   @relation(fields: [partnerId], references: [id])
  pandit              Pandit?         @relation(fields: [panditId], references: [id])
  pujaType            PujaType        @relation(fields: [pujaTypeId], references: [id])
  payout              Payout?         @relation(fields: [payoutId], references: [id])

  checklist           OrderChecklist[]
  videos              VideoSubmission[]
  notifications       Notification[]
  statusHistory       OrderStatusHistory[]
  ratings             Rating[]
}

// ─── ORDER CHECKLIST (PER ORDER INSTANCE) ─────────────

model OrderChecklist {
  id              String        @id @default(uuid())
  orderId         String
  checklistItemId String
  isCompleted     Boolean       @default(false)
  completedAt     DateTime?
  notes           String?
  skippedReason   String?

  order           PujaOrder     @relation(fields: [orderId], references: [id])
  checklistItem   ChecklistItem @relation(fields: [checklistItemId], references: [id])

  @@unique([orderId, checklistItemId])
}

// ─── VIDEO SUBMISSION ─────────────────────────────────

model VideoSubmission {
  id                  String             @id @default(uuid())
  orderId             String
  submissionNumber    Int                @default(1) // tracks resubmissions
  videoUrl            String
  thumbnailUrl        String?
  fileSizeBytes       Int?
  durationSeconds     Int?
  deviceModel         String?            // captured for fraud detection
  recordedAt          DateTime?          // EXIF timestamp
  uploadedAt          DateTime           @default(now())

  // AI Verification
  verificationStatus  VerificationStatus @default(PENDING)
  qualityScore        Float?             // 0–100
  objectDetectScore   Float?
  poseScore           Float?
  audioScore          Float?
  fraudScore          Float?             // 0 = clean, 100 = likely fraud
  perceptualHash      String?            // for duplicate detection
  aiSummary           String?            // human-readable AI explanation
  verifiedAt          DateTime?

  // Manual review
  reviewedBy          String?            // admin user ID
  reviewNotes         String?
  reviewedAt          DateTime?

  order               PujaOrder          @relation(fields: [orderId], references: [id])
}

// ─── ORDER STATUS HISTORY ─────────────────────────────

model OrderStatusHistory {
  id          String      @id @default(uuid())
  orderId     String
  fromStatus  OrderStatus?
  toStatus    OrderStatus
  changedBy   String      // user ID
  reason      String?
  changedAt   DateTime    @default(now())

  order       PujaOrder   @relation(fields: [orderId], references: [id])
}

// ─── NOTIFICATIONS ────────────────────────────────────

model Notification {
  id          String              @id @default(uuid())
  userId      String
  orderId     String?
  title       String
  body        String
  channel     NotificationChannel
  isRead      Boolean             @default(false)
  sentAt      DateTime            @default(now())
  readAt      DateTime?

  user        User                @relation(fields: [userId], references: [id])
  order       PujaOrder?          @relation(fields: [orderId], references: [id])
}

// ─── PAYOUTS ──────────────────────────────────────────

model Payout {
  id            String        @id @default(uuid())
  partnerId     String
  periodStart   DateTime      @db.Date
  periodEnd     DateTime      @db.Date
  totalOrders   Int
  grossAmount   Float
  commissionDeducted Float
  netAmount     Float
  status        PayoutStatus  @default(PENDING)
  utrNumber     String?       // bank transfer reference
  paidAt        DateTime?
  createdAt     DateTime      @default(now())

  partner       TemplePartner @relation(fields: [partnerId], references: [id])
  orders        PujaOrder[]
}

// ─── RATINGS ──────────────────────────────────────────

model Rating {
  id          String    @id @default(uuid())
  orderId     String
  panditId    String
  customerId  String
  score       Int       // 1–5
  comment     String?
  createdAt   DateTime  @default(now())

  order       PujaOrder @relation(fields: [orderId], references: [id])
  pandit      Pandit    @relation(fields: [panditId], references: [id])
}

// ─── AUDIT LOG ────────────────────────────────────────

model AuditLog {
  id          String   @id @default(uuid())
  userId      String
  action      String   // "ORDER_ASSIGNED", "VIDEO_SUBMITTED", "STATUS_CHANGED"
  entityType  String   // "PujaOrder", "VideoSubmission"
  entityId    String
  metadata    Json?
  ip          String?
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id])
}
```

---

## 5. ERP Modules — Feature Specification

### MODULE A — Temple Owner Dashboard

**A1. Command Center (Home)**
- KPI cards: Today's orders, pending assignments, videos awaiting review, revenue this month
- Priority order queue — URGENT orders surface at top with countdown timer
- Quick-assign: drag order card to pandit name → assigns instantly
- Live order status board (Socket.IO real-time)
- AI-powered insight strip: "3 orders scheduled in next 2 hours. Pandit Ramesh is overloaded — consider reassigning order #1042"

**A2. Order Inbox**
- Full order list with filter: status, date range, puja type, pandit, priority
- Column sorting: scheduled time, amount, status
- Bulk actions: bulk-assign pandit, bulk-notify customer
- Inline preview panel — click order to see details without leaving list
- Export: filtered orders to CSV

**A3. Order Detail**
- Customer ritual data: name, gotra, nakshatra, sankalp (full text), DOB, special instructions
- Pandit assignment: dropdown of available pandits with their rating + schedule conflict warning
- Timeline view: all status transitions with timestamps and changed-by user
- Video submission history: all resubmissions with AI scores per attempt
- Certificate download / resend to customer
- Manual override: admin can force-approve or force-reject any order

**A4. Pandit Roster**
- List of all pandits with current availability, rating, active orders count
- Add / edit pandit profile
- Specialisation tags per pandit
- Availability calendar view: week grid showing who is free at what time
- Performance report per pandit: completion rate, avg quality score, rating trend

**A5. Puja Type Master**
- CRUD for puja types: name, tradition, duration, base price, required items
- Checklist builder: drag-to-reorder steps, mark mandatory/optional, set estimated minutes per step
- Audio guide upload per step (used for pandit TTS)
- Activate / deactivate puja types

**A6. Quality & Fraud Monitor**
- Video submissions in MANUAL_REVIEW state — one-click approve/reject with notes
- Fraud alert list: duplicate hash matches, timestamp anomalies, flagged by AI
- Per-partner quality trend graph
- Rejection reason analytics: why are videos getting rejected most?

**A7. Revenue & Payouts**
- Monthly summary: gross revenue, commission deducted, net payout
- Per-order financials table
- Payout history: past transfers with UTR numbers
- Pending payout calculation with one-click initiate (triggers bank transfer workflow)

---

### MODULE B — Pandit Mobile App

**B1. My Schedule (Home Screen)**
- Today's pujas in chronological order — card per order
- Card shows: time, puja type, customer first name, estimated duration, status badge
- Tap to open order detail
- Tomorrow's preview section below
- Availability toggle: "Mark me as unavailable today" — surfaces to owner dashboard

**B2. Order Detail Screen**
- Customer info: first name + city (not full PII on small screen)
- Puja type + duration + items needed
- Special instructions — highlighted block
- Sankalp text — large, readable, copy button
- Start Puja button → transitions order to IN_PROGRESS

**B3. Live Checklist (core Pandit screen)**
- Full-screen step-by-step checklist
- One step at a time — large tap target to mark complete
- Step shows: title (in pandit's language), description, estimated time
- Progress bar at top: "Step 4 of 12"
- Timer per step — auto-starts when step is opened
- Voice button: TTS reads the step instruction aloud in pandit's language
- Offline-ready: entire checklist loaded locally at order start
- Cannot skip mandatory steps — shows warning dialog
- Auto-saves progress to local DB every step, syncs when online

**B4. Video Capture & Submit**
- Opens after final checklist step
- Two options: Record Now (in-app camera) or Upload from Gallery
- In-app recorder: simple record/stop, 5-min max, shows duration
- Pre-submit checklist: "Is your face visible? Is the deity visible? Is audio clear?" — 3 yes/no taps
- Upload queued if offline — shows "Queued, will upload when connected"
- After upload: shows "Submitted — AI is checking your video"

**B5. Submission Status**
- Score card appears after AI processing: large score ring (0–100)
- Approved: green badge, "Great work. Certificate sent to customer."
- Rejected: red badge + reason in pandit's language + Resubmit button
- Manual Review: amber badge, "Our team is reviewing. You will be notified."

**B6. My Performance**
- Rating: star display with total reviews
- Completion rate
- Average quality score trend (last 30 days)
- Total orders completed this month

---

### MODULE C — Platform Admin Web

**C1. All-Partners Overview**
- Table of all temple partners: status, orders this month, avg quality score, fraud flags
- Click partner → drill into partner-specific data

**C2. Fraud Investigation**
- Duplicate video hash matches across all partners
- Timestamp anomaly alerts (video recorded before puja scheduled time)
- Blacklisted pandit check
- One-click: warn partner, suspend partner, flag for review

**C3. Puja Type Global Library**
- Master list used by all partners
- Admin creates puja types; partners inherit them
- Partners can request additions via in-app form

**C4. Analytics**
- Top-performing partners by quality score
- Most booked puja types
- Order rejection rate trend
- Regional demand heatmap

**C5. Payout Management**
- Approve partner payouts, mark as paid, upload bank receipt

---

## 6. AI Integration Points (ERP-Only, No Emotion)

AI in this ERP is **purely operational**. It makes the ERP faster, more accurate, and less manual. It does not interfere with the spiritual content of rituals.

### AI-1: Smart Order Assignment
**What it does:** When a new order arrives, the system suggests the best available pandit.
**How:** Scoring model using — pandit specialisation match to puja type, current workload, past quality score on same puja type, schedule gap before next order.
**Output:** Ranked pandit suggestion with confidence %. Temple owner still clicks to confirm.

### AI-2: Auto-Generated Checklist (per order)
**What it does:** Generates the per-order checklist by enriching the master checklist with customer-specific data.
**How:** LLM takes puja type checklist + customer gotra/nakshatra/sankalp → inserts correct names and details into step descriptions ("Chant this sankalp: [customer's actual sankalp text]").
**Output:** Personalised checklist rendered in pandit's language. Zero manual work.

### AI-3: Video Quality Scoring
**What it does:** When a video is submitted, the AI pipeline scores it automatically.
**How:**
  - Frame extraction: sample 1 frame/sec
  - Object detection (YOLOv8): detects presence of ritual items from the puja type's required items list
  - Audio transcription (Whisper): transcribes spoken content, matches against expected mantra keywords
  - Completeness check: % of checklist steps that can be visually confirmed
  - Timestamp validation: video EXIF time must be within 30 min of scheduled puja time
**Output:** `quality_score` 0–100 + component sub-scores. Auto-approve >80, manual review 50–80, auto-reject <50.

### AI-4: Fraud Detection
**What it does:** Detects reused or tampered videos.
**How:**
  - Perceptual hash of each video stored in Redis
  - On new submission: compare hash against all past submissions for that partner
  - Similarity >85% = duplicate flag
  - Device fingerprint mismatch (different device from registered pandit phone) = flag
**Output:** `fraud_score` 0–100 + reason string added to `VideoSubmission`.

### AI-5: Pandit Performance Prediction
**What it does:** Predicts if a pandit is at risk of quality degradation before it happens.
**How:** Time-series model on past quality scores + completion rate + rejection count. If trend is declining, alert temple owner.
**Output:** "Pandit Ramesh's quality score has dropped 15% over 2 weeks. Consider review." — shown on owner dashboard.

### AI-6: Smart Notification Content
**What it does:** Drafts the customer-facing completion message automatically.
**How:** LLM takes order data (puja type, pandit name, completion time, quality score) → drafts a 2-sentence status update in customer's language.
**Output:** Pre-filled notification draft that owner can send with one tap or edit.

---

## 7. Offline-First Strategy (Critical for Pandit UX)

The Pandit app must work in zero-connectivity environments. Here is the exact strategy:

**At Order Acceptance:**
- Full order data pulled to local WatermelonDB
- Entire checklist downloaded
- Audio guide files downloaded (if any) for all checklist steps
- Video record/capture works fully offline
- Checklist progress saved locally on every step-tap

**During Execution:**
- Zero network calls needed
- All data reads from local DB
- Status transitions recorded locally with timestamps
- Timer and progress state persisted across app kills (via AsyncStorage backup)

**On Reconnect:**
- Delta sync runs: local changes pushed to server
- Video upload queue drains in background (retry with exponential backoff)
- Server sends any new orders or updates

**Conflict Resolution:**
- Last-write-wins for checklist items (pandit's device is authoritative during puja)
- Order status: server is authoritative for assignment changes; pandit is authoritative for progress changes

---

## 8. UX Principles — Pandit-First Design

These are non-negotiable constraints for every screen the Pandit uses:

1. **One primary action per screen.** The pandit's hands are often busy or clean (post-ritual). Every screen has one big button. No decision trees.

2. **Minimum 48dp tap targets.** Fingers, not thumbs, because hands may be wet or wearing accessories.

3. **No English-only UI.** Every string the pandit sees must render in their `languagePref`. Language is set at onboarding and can be changed in profile. Default: Hindi.

4. **Voice-first fallback.** Every text block the pandit needs to read has a TTS button. Checklists auto-read when voice mode is active.

5. **Works on ₹8,000 Android phones.** Tested on Redmi 9, Samsung Galaxy A03. No feature that requires >2GB RAM. Hermes engine mandatory. Heavy computation (video analysis) is server-side only.

6. **Status must be always visible.** Offline indicator, order timer, checklist progress — always visible on screen without scrolling.

7. **Error messages in plain language.** Not "HTTP 422 Unprocessable Entity". Instead: "Video could not upload. Check your connection and try again."

---

## 9. Order Status Machine — Strict Transitions

```
PENDING
  └── PARTNER_ACCEPTED   (temple owner acknowledges)
        └── PANDIT_ASSIGNED     (owner assigns pandit)
              └── CHECKLIST_READY      (AI generates per-order checklist)
                    └── IN_PROGRESS          (pandit starts)
                          └── VIDEO_SUBMITTED      (pandit uploads)
                                └── AI_UNDER_REVIEW     (processing)
                                      ├── APPROVED            (score > 80) → COMPLETED
                                      ├── MANUAL_REVIEW       (score 50–80)
                                      │     ├── APPROVED → COMPLETED
                                      │     └── REJECTED → VIDEO_SUBMITTED (resubmit)
                                      └── REJECTED            (score < 50 or fraud)
                                            └── VIDEO_SUBMITTED (pandit resubmits)

Any state → CANCELLED (admin or customer initiated, with reason)
```

Every transition is guarded server-side. Invalid transitions return `400 Bad Request` with reason.

---

## 10. API Route Map (Fastify)

```
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout

GET    /orders                        # list with filters
POST   /orders                        # create (from platform webhook)
GET    /orders/:id                    # full detail
PATCH  /orders/:id/status             # guarded transition
PATCH  /orders/:id/assign-pandit      # owner assigns pandit
POST   /orders/:id/start              # pandit starts puja
GET    /orders/:id/checklist          # get per-order checklist
PATCH  /orders/:id/checklist/:itemId  # mark step complete

POST   /orders/:id/videos             # submit video
GET    /orders/:id/videos             # list submissions

GET    /pandits                       # owner: list own pandits
POST   /pandits                       # owner: add pandit
PATCH  /pandits/:id                   # owner: edit
GET    /pandits/:id/availability      # schedule

GET    /puja-types                    # list active
POST   /puja-types                    # admin: create
PATCH  /puja-types/:id                # admin: edit
GET    /puja-types/:id/checklist      # master checklist items

GET    /analytics/partner             # owner: own stats
GET    /analytics/platform            # admin: all stats

GET    /payouts                       # owner: payout history
POST   /payouts/:id/approve           # admin: approve payout

GET    /notifications                 # user: own notifications
PATCH  /notifications/:id/read

GET    /audit-logs                    # admin: full audit trail
```

---

## 11. Build Phases — Execution Plan

### Phase 1 — Foundation (Week 1–2)
- [ ] Monorepo setup (Turborepo)
- [ ] Prisma schema + PostgreSQL migrations
- [ ] Fastify server bootstrap with JWT auth
- [ ] All 4 user role creation + login/logout
- [ ] WatermelonDB setup in React Native app
- [ ] Basic order CRUD + status machine (no AI)
- [ ] Expo Router role-based navigation skeleton

### Phase 2 — Core ERP Screens (Week 3–5)
- [ ] Temple Owner: Order inbox + detail screen
- [ ] Temple Owner: Pandit assignment flow
- [ ] Temple Owner: Puja type + checklist builder
- [ ] Pandit: My schedule screen
- [ ] Pandit: Order detail + Start Puja
- [ ] Pandit: Live checklist with offline support
- [ ] Real-time order status (Socket.IO)
- [ ] Push notifications (FCM)

### Phase 3 — Media + AI (Week 6–8)
- [ ] In-app video recording (Expo Camera)
- [ ] S3 upload with offline queue + retry
- [ ] FastAPI sidecar: video analysis pipeline
- [ ] YOLOv8 object detection integration
- [ ] Whisper audio transcription
- [ ] Perceptual hash fraud detection
- [ ] Quality score computation + storage
- [ ] AI checklist personalisation (LLM)
- [ ] Smart pandit assignment suggestion

### Phase 4 — Polish + Edge Cases (Week 9–10)
- [ ] Multilingual UI — all 10 Indian languages (see Section 13)
- [ ] TTS voice guidance for pandit
- [ ] Certificate PDF generation (PDFKit)
- [ ] Payout calculation + history
- [ ] Analytics dashboards (owner + admin)
- [ ] Audit log viewer
- [ ] Edge device testing (Redmi 9, Samsung A03)
- [ ] Offline stress test: 2-hour zero-connectivity session

### Phase 5 — Security + Launch (Week 11–12)
- [ ] Biometric auth (Expo LocalAuthentication)
- [ ] Rate limiting (Redis)
- [ ] API input validation (Zod)
- [ ] Penetration test on auth routes
- [ ] Docker prod build + ECS deployment
- [ ] Monitoring (Sentry + Grafana)
- [ ] Load test: 1000 concurrent orders

---

## 13. Multilingual System — 10 Indian Languages

### 13.1 Supported Languages

| # | Language | ISO Code | Script | Primary Region | Pandit Coverage |
|---|---|---|---|---|---|
| 1 | Hindi | `hi` | Devanagari | UP, MP, Rajasthan, Bihar, Uttarakhand | Very High |
| 2 | Marathi | `mr` | Devanagari | Maharashtra | High |
| 3 | Tamil | `ta` | Tamil | Tamil Nadu, Puducherry | High |
| 4 | Telugu | `te` | Telugu | Andhra Pradesh, Telangana | High |
| 5 | Kannada | `kn` | Kannada | Karnataka | High |
| 6 | Malayalam | `ml` | Malayalam | Kerala, Lakshadweep | High |
| 7 | Bengali | `bn` | Bengali | West Bengal, Tripura | Medium |
| 8 | Gujarati | `gu` | Gujarati | Gujarat, Dadra & NH | Medium |
| 9 | Punjabi | `pa` | Gurmukhi | Punjab, Haryana, Delhi | Medium |
| 10 | Odia | `or` | Odia | Odisha | Medium |

> English (`en`) is supported as an eleventh option for admin users and onboarding. It is never the default for Pandit-facing screens.

---

### 13.2 What Gets Translated

Every string that a **Pandit** or **Temple Owner** sees in the app is translated. This is not optional — it is a hard requirement for every screen render.

| Content Type | Translated | Notes |
|---|---|---|
| App UI labels (buttons, tabs, headers) | Yes | Static JSON locale file |
| Order status badges | Yes | e.g. "प्रगति में" (hi), "செயல்படுகிறது" (ta) |
| Checklist step titles | Yes | Stored per language in `ChecklistItem.titleRegional` |
| Checklist step descriptions | Yes | Stored per language |
| Error messages | Yes | Never show raw API errors |
| Push notification title + body | Yes | Sent in recipient's `languagePref` |
| TTS voice guidance | Yes | Spoken in pandit's language |
| AI-generated checklists | Yes | LLM prompted to output in target language |
| Customer-facing certificate | Yes | Generated in customer's language |
| Sankalp / gotra field labels | Yes | Religiously correct terminology per region |
| Admin dashboard | English only | Admins are platform-level, English sufficient |

---

### 13.3 Tech Implementation

#### Frontend — React Native

Library: `i18next` + `react-i18next` + `expo-localization`

```
/packages/shared/
  locales/
    hi.json       ← Hindi (base/default)
    mr.json       ← Marathi
    ta.json       ← Tamil
    te.json       ← Telugu
    kn.json       ← Kannada
    ml.json       ← Malayalam
    bn.json       ← Bengali
    gu.json       ← Gujarati
    pa.json       ← Punjabi
    or.json       ← Odia
    en.json       ← English (fallback)
```

**Initialisation (shared across mobile + web):**
```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

const SUPPORTED = ['hi','mr','ta','te','kn','ml','bn','gu','pa','or','en'];

i18n.use(initReactI18next).init({
  resources: { hi, mr, ta, te, kn, ml, bn, gu, pa, or, en },
  lng: userProfile.languagePref ?? Localization.locale.split('-')[0],
  fallbackLng: 'hi',        // always falls back to Hindi, never English
  supportedLngs: SUPPORTED,
  interpolation: { escapeValue: false },
});
```

**Runtime language switch** (pandit changes language in settings — takes effect immediately, no restart):
```typescript
const { changeLanguage } = useTranslation();
await changeLanguage(selectedLang);  // i18next hot-swaps all strings
await api.patch('/me', { languagePref: selectedLang }); // persist to DB
```

**Usage in component:**
```typescript
const { t } = useTranslation();
<Text>{t('checklist.step_complete')}</Text>   // → "चरण पूर्ण" (hi)
                                               // → "படி முடிந்தது" (ta)
```

---

#### Locale File Structure

Each locale JSON is flat-keyed and namespaced. Every key exists in all 10 files — missing keys throw a build-time CI lint error.

**`hi.json` (Hindi — reference file):**
```json
{
  "common": {
    "save": "सहेजें",
    "cancel": "रद्द करें",
    "submit": "जमा करें",
    "back": "वापस",
    "loading": "लोड हो रहा है...",
    "offline": "आप ऑफ़लाइन हैं",
    "retry": "पुनः प्रयास करें"
  },
  "auth": {
    "login": "लॉग इन करें",
    "phone_label": "मोबाइल नंबर",
    "otp_label": "OTP दर्ज करें",
    "biometric_prompt": "अपनी पहचान सत्यापित करें"
  },
  "orders": {
    "title": "मेरे ऑर्डर",
    "status_pending": "प्रतीक्षारत",
    "status_assigned": "सौंपा गया",
    "status_in_progress": "प्रगति में",
    "status_completed": "पूर्ण",
    "status_rejected": "अस्वीकृत",
    "urgent_badge": "अत्यावश्यक",
    "start_puja": "पूजा प्रारंभ करें",
    "customer_gotra": "गोत्र",
    "customer_nakshatra": "नक्षत्र",
    "customer_sankalp": "संकल्प"
  },
  "checklist": {
    "title": "चेकलिस्ट",
    "step_of": "चरण {{current}} / {{total}}",
    "step_complete": "चरण पूर्ण",
    "mandatory_warning": "यह चरण अनिवार्य है",
    "all_done": "सभी चरण पूर्ण हुए",
    "listen": "सुनें"
  },
  "video": {
    "record_title": "वीडियो रिकॉर्ड करें",
    "upload_title": "वीडियो अपलोड करें",
    "queued": "अपलोड कतार में है",
    "submitted": "जमा हो गया",
    "approved": "स्वीकृत",
    "rejected": "अस्वीकृत — पुनः जमा करें",
    "score_label": "गुणवत्ता स्कोर"
  },
  "errors": {
    "network": "नेटवर्क त्रुटि। पुनः प्रयास करें।",
    "upload_failed": "अपलोड विफल। कनेक्शन जांचें।",
    "invalid_otp": "OTP गलत है।"
  }
}
```

**`ta.json` (Tamil — same keys):**
```json
{
  "common": {
    "save": "சேமி",
    "cancel": "ரத்து செய்",
    "submit": "சமர்ப்பி",
    "back": "திரும்பு",
    "loading": "ஏற்றுகிறது...",
    "offline": "நீங்கள் ஆஃப்லைனில் இருக்கிறீர்கள்",
    "retry": "மீண்டும் முயற்சி"
  },
  "orders": {
    "title": "என் ஆர்டர்கள்",
    "status_pending": "நிலுவையில்",
    "status_assigned": "ஒதுக்கப்பட்டது",
    "status_in_progress": "செயல்படுகிறது",
    "status_completed": "முடிந்தது",
    "status_rejected": "நிராகரிக்கப்பட்டது",
    "start_puja": "பூஜை தொடங்கு",
    "customer_gotra": "கோத்ரம்",
    "customer_nakshatra": "நட்சத்திரம்",
    "customer_sankalp": "சங்கல்பம்"
  },
  "checklist": {
    "title": "சரிபார்ப்பு பட்டியல்",
    "step_of": "படி {{current}} / {{total}}",
    "step_complete": "படி முடிந்தது",
    "mandatory_warning": "இந்த படி கட்டாயமாகும்",
    "all_done": "அனைத்து படிகளும் முடிந்தன",
    "listen": "கேளுங்கள்"
  },
  "video": {
    "record_title": "வீடியோ பதிவு செய்",
    "upload_title": "வீடியோ பதிவேற்று",
    "queued": "பதிவேற்றம் வரிசையில் உள்ளது",
    "submitted": "சமர்ப்பிக்கப்பட்டது",
    "approved": "அங்கீகரிக்கப்பட்டது",
    "rejected": "நிராகரிக்கப்பட்டது — மீண்டும் சமர்ப்பி",
    "score_label": "தர மதிப்பெண்"
  }
}
```

---

#### Backend — Dynamic Language Resolution

Every API response that contains user-facing strings resolves language server-side using the requesting user's `languagePref`.

**Pattern — checklist items:**
```typescript
// Fastify route handler
fastify.get('/orders/:id/checklist', async (req, reply) => {
  const lang = req.user.languagePref; // from JWT claim
  const items = await db.orderChecklist.findMany({
    where: { orderId: req.params.id },
    include: { checklistItem: true }
  });

  return items.map(item => ({
    ...item,
    title: resolveTitle(item.checklistItem, lang),
    description: resolveDescription(item.checklistItem, lang),
  }));
});

function resolveTitle(item: ChecklistItem, lang: string): string {
  if (lang === 'hi' && item.titleHindi) return item.titleHindi;
  const regional = item.titleRegional as Record<string, string> | null;
  if (regional?.[lang]) return regional[lang];
  return item.titleHindi ?? item.title; // Hindi fallback, then English
}
```

**Pattern — push notifications:**
```typescript
async function sendOrderNotification(order: PujaOrder, event: string) {
  const pandit = await db.user.findUnique({ where: { id: order.pandit.userId } });
  const lang = pandit.languagePref;
  const t = getServerTranslation(lang); // server-side i18next instance

  await pushService.send({
    token: pandit.fcmToken,
    title: t(`notifications.${event}.title`),
    body: t(`notifications.${event}.body`, { orderCode: order.orderCode }),
  });
}
```

---

#### TTS Voice Guidance (Pandit Screen)

The Pandit's checklist screen has a **Listen** button per step. When tapped, the step description is read aloud in the pandit's language using device TTS.

```typescript
import * as Speech from 'expo-speech';

const { t, i18n } = useTranslation();

const speakStep = (text: string) => {
  const langMap: Record<string, string> = {
    hi: 'hi-IN',
    mr: 'mr-IN',
    ta: 'ta-IN',
    te: 'te-IN',
    kn: 'kn-IN',
    ml: 'ml-IN',
    bn: 'bn-IN',
    gu: 'gu-IN',
    pa: 'pa-IN',
    or: 'or-IN',
  };

  Speech.speak(text, {
    language: langMap[i18n.language] ?? 'hi-IN',
    pitch: 1.0,
    rate: 0.85, // slightly slower — clearer for complex ritual terms
  });
};
```

**Voice-mode toggle:** Pandit can enable "Auto-read mode" — each step is spoken automatically when it appears, without tapping Listen. Implemented via `useEffect` watching `currentStepIndex`.

---

#### AI Checklist Personalisation — Language-Aware

When generating a personalised checklist for an order, the LLM is prompted in the target language:

```typescript
async function generatePersonalisedChecklist(
  order: PujaOrder,
  masterChecklist: ChecklistItem[],
  lang: string
): Promise<string[]> {

  const langNames: Record<string, string> = {
    hi: 'Hindi', mr: 'Marathi', ta: 'Tamil', te: 'Telugu',
    kn: 'Kannada', ml: 'Malayalam', bn: 'Bengali',
    gu: 'Gujarati', pa: 'Punjabi', or: 'Odia',
  };

  const prompt = `
You are a puja checklist assistant. Personalise the following ritual steps 
for this specific devotee. Insert their name, gotra, nakshatra, and sankalp 
where applicable. Respond ONLY in ${langNames[lang]}.

Devotee: ${order.customerName}
Gotra: ${order.customerGotra ?? 'not specified'}
Nakshatra: ${order.customerNakshatra ?? 'not specified'}
Sankalp: ${order.customerSankalp ?? 'not specified'}

Steps to personalise:
${masterChecklist.map((s, i) => `${i + 1}. ${s.title}`).join('\n')}

Return a JSON array of personalised step strings, one per step.
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
  });

  return JSON.parse(response.choices[0].message.content).steps;
}
```

---

#### Bhashini API Integration (Fallback + STT)

For speech-to-text in regional languages (used in audio mantra verification), the system uses **Bhashini** — Government of India's free multilingual NLP platform. This is more accurate than Whisper for Indian languages, especially Sanskrit-influenced liturgical speech.

```typescript
// Bhashini ASR for regional language audio
async function transcribeWithBhashini(
  audioBuffer: Buffer,
  lang: string
): Promise<string> {
  const langCodeMap: Record<string, string> = {
    hi: 'hi', mr: 'mr', ta: 'ta', te: 'te',
    kn: 'kn', ml: 'ml', bn: 'bn', gu: 'gu', pa: 'pa', or: 'or',
  };

  const response = await fetch('https://dhruva-api.bhashini.gov.in/services/inference/pipeline', {
    method: 'POST',
    headers: {
      'Authorization': process.env.BHASHINI_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      pipelineTasks: [{ taskType: 'asr', config: { language: { sourceLanguage: langCodeMap[lang] } } }],
      inputData: { audio: [{ audioContent: audioBuffer.toString('base64') }] },
    }),
  });

  const data = await response.json();
  return data.pipelineResponse[0].output[0].source;
}
```

---

### 13.4 Language Selection UX (Onboarding)

The first screen after phone OTP verification is a **full-screen language picker** — before any other onboarding step. This ensures the pandit never sees a screen in the wrong language.

**Design:**
- Grid of 10 language cards (2 columns × 5 rows)
- Each card: language name in that language (e.g. "हिंदी", "தமிழ்", "తెలుగు") + state name below in English
- Large tap targets (min 72px height)
- Selection stored immediately to local device + synced to server on next step
- Can be changed anytime from Profile → Language

**Language card content:**

| Card | Native Script | English Label | Region hint |
|---|---|---|---|
| Hindi | हिंदी | Hindi | UP, MP, Rajasthan |
| Marathi | मराठी | Marathi | Maharashtra |
| Tamil | தமிழ் | Tamil | Tamil Nadu |
| Telugu | తెలుగు | Telugu | Andhra, Telangana |
| Kannada | ಕನ್ನಡ | Kannada | Karnataka |
| Malayalam | മലയാളം | Malayalam | Kerala |
| Bengali | বাংলা | Bengali | West Bengal |
| Gujarati | ગુજરાતી | Gujarati | Gujarat |
| Punjabi | ਪੰਜਾਬੀ | Punjabi | Punjab |
| Odia | ଓଡ଼ିଆ | Odia | Odisha |

---

### 13.5 Translation Pipeline (How Translations Are Maintained)

**Source of truth:** Hindi (`hi.json`) is the reference file. All other languages are generated from it and reviewed by native speakers before release.

**CI/CD lint rule:** A GitHub Actions check runs on every PR:
```bash
node scripts/check-locale-keys.js  
# Fails if any key present in hi.json is missing from any other locale file
# Blocks merge until all keys are present
```

**Adding a new string workflow:**
1. Developer adds key + Hindi value to `hi.json`
2. CI lint fails for all other locales
3. Translation team fills in all 9 other locale files
4. CI lint passes
5. PR merges

**Machine translation as draft:** For new strings, Google Cloud Translation API auto-fills a draft value tagged `// DRAFT — needs human review`. Human review clears the tag before release.

---

## 12. Key Decisions Log

| Decision | Choice | Reason |
|---|---|---|
| Single backend language | Node.js + TypeScript | Full-stack JS, fastest team velocity |
| Mobile framework | React Native (Expo) | One codebase, OTA updates, budget device support |
| Offline DB | WatermelonDB | True SQLite sync, not AsyncStorage workaround |
| Video analysis | Server-side only | Budget Android cannot run YOLOv8 on-device |
| Status machine | Server-enforced | Prevents client-side tampering |
| Checklist personalisation | LLM per-order | Replaces manual pandit briefing |
| Language | Hindi default, 10 Indian langs | Primary pandit demographic; Bhashini for STT |
| AI auto-approve threshold | Score > 80 | Calibrated to reduce false positives |
| Resubmission allowed | Yes, unlimited | Fault-tolerant; rejects still logged |
| Payout trigger | Admin-manual | Compliance requirement; not auto-debit |

---

*Document version: 1.0 — Prepared for Shlok, 3i Onetra ERP project*
*Strictly operational focus. No spiritual content is automated, altered, or evaluated beyond technical delivery proof.*
