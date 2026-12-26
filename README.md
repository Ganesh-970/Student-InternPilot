<div align="center">

![Student-InternPilot — India-Only Official Internships Banner](https://raw.githubusercontent.com/Ganesh-970/Student-InternPilot/main/docs/preview.png)

# Student-InternPilot

**India-Only Official Internships & Premier Academic Programs — unified on one clean page, with all amounts in ₹ INR.**

[![Next.js 15](https://img.shields.io/badge/Next.js-15-E11D48?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-160A0C?style=flat-square&logo=typescript&logoColor=FB7185)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-160A0C?style=flat-square&logo=tailwind-css&logoColor=FB7185)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Tests-14%20passing-10B981?style=flat-square)](./tests)
[![License: MIT](https://img.shields.io/badge/License-MIT-E11D48?style=flat-square)](./LICENSE)

</div>

---

## 🎬 20-Second Animated Walkthrough

![Student-InternPilot 20-second animated walkthrough](https://raw.githubusercontent.com/Ganesh-970/Student-InternPilot/main/docs/demo.gif)

> 📥 Prefer full 1280×720 HD video? Download or watch [**`docs/demo.mp4`**](./docs/demo.mp4) (`20 seconds • 30fps • H.264`).

---

## ✨ Key Features

- **100% India-Only Feed** — Strictly excludes non-India and global listings (`All India`, `Remote (India)`, and all **28 States + 8 Union Territories**).
- **One Unified Main Page (`/explore` & `/dashboard`)** — Combines:
  - **Live Direct-Apply Company Internships** pulled exclusively from official public ATS APIs (Greenhouse, Lever, Ashby, SmartRecruiters) — linking straight to the company's application page (`#app`, `/apply`, `/application`).
  - **90 Official Indian Academic, Research & Government Programs** — all **23 IITs**, **IISc Bengaluru**, all **31 NITs**, **7 IIITs**, **6 IISERs**, **IIM A/B/C**, **BITS Pilani**, **AIIMS Delhi**, **TIFR**, **IMSc**, **ISI Kolkata**, **ISRO/IIRS**, **DRDO**, **BARC**, **C-DAC**, **AICTE**, **MeitY Digital India**, **NITI Aayog**, and **SIH** (Summer, Winter, Fellowship, Training & Workshops).
- **₹ INR Only** — Every disclosed stipend is formatted in Indian Rupees (`₹` with `en-IN` grouping); converted foreign amounts are honestly marked `(approx)` and undisclosed stipends never invent fake numbers.
- **Released & Last Date on Every Card** — Transparently displays posting date and deadline (`Rolling / check site` when undisclosed).
- **30-Minute Auto-Sync & Instant Auto-Close** — Automatically re-checks official ATS APIs every 30 minutes (`vercel.json` + in-process Node scheduler + manual **Check new now** button) and closes roles immediately when removed from a live HTTP-200 board.
- **74-Source Transparency Registry (`/sources` & `/api/sources`)** — Every requested government, state, private, ATS, and dataset source is explicitly registered with live status, trust tier, and compliance notes (see [`compliance.md`](./compliance.md)).
- **No Fake Listings & No Scraping** — Zero scraping of LinkedIn, Internshala, Naukri, or Indeed. Scam red-flag detection filters out registration fees, paid training, and security deposits.
- **Complete Student Workflow** — Persistent DB-backed login (email/password + optional Google OAuth), Onboarding Wizard, Resume Upload & Parsing (PDF/DOCX), Application Tracker (6-stage Kanban + CSV export), Saved Jobs & Alerts (`.ics` deadline export), `⌘K` Command Palette, Companies Directory (`/companies`), and role-gated Admin Console (`/admin`).
- **Minimalist Blackish-Red Dark UI** — Crisp `#0C0506` / `#160A0C` surfaces, crimson accents (`#E11D48` / `#FB7185`), tactile spring bounce interactions, responsive from mobile to desktop, **no star ratings**.

---

## 🛠️ How It Was Built

### Tech Stack
| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router), React 19, TypeScript 5.7 |
| **Styling & Motion** | Tailwind CSS, Radix UI / shadcn-style primitives, Framer Motion, lucide-react |
| **Database & Auth** | Dual persistence: **Local Atomic JSON DB** (`data/app-db.json`, zero-key demo mode) + committed **Supabase Postgres / Auth / Storage / pgvector** migrations (`supabase/migrations/`) |
| **Ingestion & Validation** | TypeScript ATS adapters (`workers/adapters/`), Zod schema validation, polite throttling + exponential backoff, scam red-flag filter, fuzzy Levenshtein deduplication (`sources/dedupe.ts`) |
| **Resume & AI (Optional)** | `pdf-parse` + `mammoth` → Gemini Flash structured extraction & embeddings with deterministic regex + TF-IDF cosine fallbacks |
| **Scheduling** | Vercel Cron (`*/30 * * * *`) + in-process 30-min scheduler (`src/lib/auto-sync.ts`) |
| **Testing** | Vitest (unit tests for matching engine, ATS adapters, and 74-source registry/dedupe) + Playwright smoke test config |

### Architecture Pipeline

```text
Official ATS Public APIs (Greenhouse / Lever / Ashby / SmartRecruiters)
        │
        ▼
  Zod Schema Validation + Scam Red-Flag Filter + Internship Role Classifier
        │
        ▼
  Strict India-Only Filter (src/lib/countries.ts) + Trust-Score Dedupe (sources/dedupe.ts)
        │
        ▼
  Persistent DB (Local JSON or Supabase)  ◄──  30-Min Auto-Sync + Instant Auto-Close
        │
        ▼
  Next.js 15 Unified UI (/explore, /dashboard, /companies, /sources, /tracker)
  + 90 Official IIT / IISc / NIT / IIIT / IISER / IIM / Govt / Workshop Portals
```

### Repository Structure
```text
Student-InternPilot/
├── docs/                  # Hero preview banner (preview.png) & 20s animated video (demo.mp4, demo.gif)
├── sources/               # 74-source registry, unified schema, dedupe engine & sync-status CLI
├── src/
│   ├── app/               # Next.js 15 App Router pages & REST API routes
│   ├── components/        # Reusable UI cards, CountryStateBar, LiveSyncBar, ExploreClient
│   └── lib/               # Config, India-only filter, INR formatter, academic programs, DB & auth
├── supabase/migrations/   # Committed additive, non-destructive Postgres SQL migrations
├── tests/                 # Vitest unit tests (matching, adapters, sources)
├── workers/               # Official ATS ingestion adapters, HTTP client, seed & cron scripts
├── compliance.md          # Legal & scraping compliance matrix for all 74 sources
├── SECURITY.md            # Security & privacy policy
├── .env.example           # Safe template of all optional environment variables
└── vercel.json            # 30-minute Vercel Cron configuration
```

---

## 💻 How to Install & Run on Your Computer

### Prerequisites
- **Node.js 18+** (Node 20 LTS recommended) — [nodejs.org](https://nodejs.org/)
- **npm 9+** (bundled with Node.js)
- **Git** — [git-scm.com](https://git-scm.com/)
- *(No paid API keys, no Docker, and no GPU required!)*

### Step-by-Step Installation

```bash
# 1. Clone the repository
git clone https://github.com/Ganesh-970/Student-InternPilot.git
cd Student-InternPilot

# 2. Install dependencies
npm install

# 3. (Optional) Create your local environment file
# Windows PowerShell:
Copy-Item .env.example .env.local
# macOS / Linux:
cp .env.example .env.local

# 4. Initialize local database & fetch live official ATS internships
npm run seed
npm run ingest

# 5. Start the development server
npm run dev
```

Open **`http://localhost:3000/explore`** in your browser.

### Production Mode (Fastest Local Performance)
```bash
npm run build
npm run start
```

### Demo Accounts (Local Mode Only)
- **Student:** `demo@internpilot.dev` / `DemoPass123!`
- **Admin:** `admin@internpilot.dev` / `AdminPass123!`

---

## 🧪 Useful Commands

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server on `http://localhost:3000` |
| `npm run build` | Compile optimized production build |
| `npm run start` | Run production server on port `3000` |
| `npm run typecheck` | Run TypeScript strict check (`tsc --noEmit`) |
| `npm test` | Run Vitest unit test suite (14 tests across 3 files) |
| `npm run ingest` | Fetch fresh live roles from official ATS boards |
| `npm run sync:status` | View sync status summary across registered sources |
| `npm run seed` | Initialize local persistent DB seed fixtures |
| `npm run test:e2e` | Run Playwright smoke test against running server |

---

## 🔐 Optional Environment Variables (`.env.example`)

Every variable is **optional**. Without keys, Student-InternPilot runs fully using the local atomic JSON database (`data/app-db.json`), cookie-backed `scrypt` + `SHA-256` sessions, regex resume parsing, and TF-IDF cosine matching.

| Variable | Purpose | Fallback Without Key |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Postgres/Auth URL | Local atomic JSON DB (`data/app-db.json`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | Persistent local cookie sessions |
| `SUPABASE_SERVICE_ROLE_KEY` | Server/cron DB writes | Local DB write access |
| `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED` | Enable real Supabase Google OAuth | Local Google account demo sign-in |
| `GEMINI_API_KEY` | Gemini Flash extraction, tips & embeddings | Regex parser + TF-IDF cosine |
| `RAPIDAPI_KEY` | Optional JSearch adapter (source #73) | Marked unavailable in `/sources` |
| `APIFY_API_TOKEN` | Optional Apify adapters (sources #66–#68) | Marked unavailable in `/sources` |
| `RESEND_API_KEY` | Weekly email digest delivery | Console preview + DB log |
| `CRON_SECRET` | Protects `/api/cron/ingest` in production | Allowed in local dev |
| `ADMIN_EMAILS` | Comma-separated admin emails | `admin@internpilot.dev` |

### Supabase Setup (Optional Cloud Deployment)
1. Create a Supabase project and run the committed additive SQL migrations in `supabase/migrations/`:
   - `001_initial_schema.sql`
   - `002_add_streak_and_feature_flags.sql`
   - `003_unified_sources_schema.sql`
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (or Vercel project settings).

---

## 🛡️ Security & Privacy

- **Zero secrets committed:** `.env`, `.env.local`, `*.pem`, `*.key`, and local runtime databases (`data/app-db.json`, `data/uploads/`) are strictly excluded via [`.gitignore`](./.gitignore).
- **Strong local auth:** Passwords hashed with `crypto.scryptSync` + per-user random salt and verified with `crypto.timingSafeEqual`; sessions stored hashed (`SHA-256`) in `HttpOnly`, `SameSite=Lax` cookies (`Secure` on HTTPS).
- **Honest ATS compliance:** See [`compliance.md`](./compliance.md) and [`SECURITY.md`](./SECURITY.md) for full details.
- **No personal data:** All demo accounts and screenshots use synthetic sample data only.

---

## 📄 License

Released under the [MIT License](./LICENSE). Rename the entire application from one config constant in [`src/lib/config.ts`](./src/lib/config.ts) (`APP_CONFIG.APP_NAME`).
