# Contributing to Student-InternPilot

Thank you for helping improve **Student-InternPilot**!

## Development Workflow
1. Fork this repository and clone your fork.
2. Create a feature branch: `git checkout -b feat/your-feature`.
3. Install dependencies: `npm install`.
4. Run checks before committing:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```
5. Open a pull request against `main` with a clear description of what changed.

## Hard Rules
- **India-only focus:** Keep `/explore`, `/dashboard`, and `/api/internships` strictly India-only.
- **No unauthorized scraping:** Never add scrapers for sites that forbid scraping (LinkedIn, Internshala, Naukri, Indeed). See [`compliance.md`](./compliance.md).
- **No secrets or personal data:** Never commit `.env.local`, API keys, tokens, or `data/app-db.json`.
- **₹ INR only:** Format all disclosed stipends using `formatStipend()` in `src/lib/utils.ts`.
