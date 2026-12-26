# Compliance & Legal Guardrails (`compliance.md`)

Study-InternPilot tracks **74 internship sources** across India and enforces a strict **India-only** runtime display filter (`src/lib/countries.ts`). Nothing is silently dropped — every source has an explicit adapter file in `sources/` and is reported in `GET /api/sources` with its exact technical & legal status.

## Policy Rules
1. **No unauthorized scraping:** Sources that forbid automated scraping in `robots.txt` or Terms of Service (e.g., LinkedIn, Naukri, Indeed, Internshala, Foundit, etc.) are implemented as `enabled: false` (`status: "unavailable"`) stubs unless accessed via a licensed API token you explicitly supply.
2. **Public APIs first:** Greenhouse, Lever, SmartRecruiters, and Ashby expose official public JSON endpoints designed for job boards and are enabled by default (`status: "active"`).
3. **Licensed APIs (opt-in via env vars):** JSearch (RapidAPI) and Apify Actors activate automatically only when you provide your own valid API credentials in `.env.local`.
4. **Rate limiting & backoff:** All live adapters enforce ~1 req/sec per host, random jitter, timeouts, and exponential backoff.
5. **Zero PII retention:** We never store recruiter phone numbers, personal emails, or applicant PII from listings.
6. **Auto-expiry:** Every internship stores `fetched_at` and `expires_at`; postings disappear immediately when removed by their employer's live API or after deadline / 30 days.

## Source Classification Matrix (All 74 Sources)

| Tier | Count | Sources | Method | Default Status |
|---|---|---|---|---|
| **Tier 1A: Central Govt Portals** | 13 | NCS, PMIS, AICTE, NATS, NAPS, NITI Aayog, TULIP, Digital India (MeitY), DGFT, NCST, MCA, DPE/Finance, WCD | No public JSON API (portal links only; `is_verified: true` flag reserved for official feeds/imports) | `unavailable` (stub, official link exposed) |
| **Tier 1B: State Govt Portals** | 17 | MP Skills, Bihar, Jharkhand, Odisha, Haryana, Punjab, Uttarakhand, Assam, APSSDC, Karnataka, Kerala, Tamil Nadu, Telangana, Mahakaushalya, MahaSwayam, Gujarat, Rajasthan | No public JSON API (HTML portals only) | `unavailable` (stub, official link exposed) |
| **Tier 2: Private Job Boards** | 23 | Internshala, Unstop, Internsnest, HelloIntern, LetsIntern, Twenty19, MakeIntern, Freshersworld, Naukri, LinkedIn, Indeed, Foundit, CutShort, Instahyre, Hirect, Apna, Shine, WorkIndia, Hirist, Wellfound, Youth4work, Cuvette, GeeksforGeeks Jobs | Protected by `robots.txt` / ToS / anti-bot gates | `unavailable` (stub; use licensed Tier 4 APIs instead) |
| **Tier 3: Public ATS & Career APIs** | 11 | **Greenhouse, Lever, Ashby, SmartRecruiters** (4 active public APIs); Workday, Oracle Cloud, Eightfold, SAP SuccessFactors, Keka, greytHR, Zoho Recruit (7 tenant-gated stubs) | **Public JSON API** (4 active) / tenant stub (7 unavailable) | **4 `active`**, 7 `unavailable` |
| **Tier 4: APIs, Scrapers & Datasets** | 10 | JSearch (RapidAPI), Apify India Jobs Monitor, Apify ATS Jobs API, Apify Internshala Scraper (opt-in via env tokens); HireHunt, EasyJobs, Maze006, omkarcloud, Paulie-Aditya GitHub, Kaggle AICTE CSV (dataset/external tool adapters) | Licensed API / external package / local CSV import | `unavailable` until credentials/dataset provided |
