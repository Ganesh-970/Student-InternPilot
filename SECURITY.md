# Security & Privacy Policy

## No Secrets or Personal Data in Repository
- All runtime secrets (Supabase keys, Gemini API key, Resend API key, RapidAPI/Apify tokens, `CRON_SECRET`) live strictly in `.env.local` or deployment environment variables — never in source control.
- Local runtime database files (`data/app-db.json`) and uploaded resumes (`data/uploads/`) are excluded via `.gitignore` so no user emails, password hashes, session tokens, or resumes are ever committed.
- Demo accounts documented in `README.md` are synthetic local-only fixtures (`demo@internpilot.dev`, `admin@internpilot.dev`).

## Authentication & Session Security
- Passwords are hashed with Node.js `crypto.scryptSync` using per-user random salts and compared with `crypto.timingSafeEqual`.
- Session tokens are stored hashed (`SHA-256`) in the database and delivered via `HttpOnly`, `SameSite=Lax` cookies (`Secure` when served over HTTPS).
- In production, configure Supabase Auth + Row-Level Security (RLS) via the committed migrations in `supabase/migrations/`.

## Data Source Safety & Legal Compliance
- Only official public ATS APIs (Greenhouse, Lever, Ashby, SmartRecruiters) and official institutional portals are queried — no scraping of LinkedIn, Internshala, Naukri, or Indeed.
- All external ATS responses are validated with **Zod** schemas and checked for scam red flags (registration fees, paid training, security deposits) before storage.
- See [`compliance.md`](./compliance.md) for the full 74-source compliance matrix.

## Reporting a Vulnerability
If you discover a security vulnerability, please open a private security advisory in the repository's **Security → Advisories** tab rather than posting exploit details publicly.
