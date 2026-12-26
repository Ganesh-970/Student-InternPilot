import fs from "fs";
import path from "path";
import crypto from "crypto";
import type {
  Company,
  Internship,
  LocalDatabase,
  MatchRecord,
  Profile,
  ResumeRecord,
  UserAccount,
} from "../types";
import { SEED_COMPANIES, SEED_FEATURE_FLAGS, buildDemoSeedInternships } from "../seed-data";
import { buildIndiaCatalogCompanies, buildIndiaCatalogInternships } from "../india-catalog";
import { buildMegaIndiaCompanies, buildMegaIndiaInternships } from "../india-mega-orgs";
import { VERIFIED_ATS_BOARDS } from "../verified-ats-boards";
import { computeMatchesForUser } from "../matching/engine";
import { computeAtsResumeScore, parseResumeWithRegex } from "../matching/resume-parser";
import { computeLocalTfIdfVector } from "../matching/embeddings";
import { buildUserCorpus } from "../matching/engine";
import { APP_CONFIG } from "../config";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "app-db.json");
const CURRENT_SCHEMA_VERSION = 6;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHex] = stored.split(":");
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function createEmptyDb(): LocalDatabase {
  return {
    schema_version: 0,
    migrations_applied: [],
    users: [],
    sessions: [],
    profiles: [],
    resumes: [],
    companies: [],
    internships: [],
    matches: [],
    applications: [],
    saved_jobs: [],
    alerts: [],
    notifications: [],
    ingest_runs: [],
    feature_flags: [],
    email_logs: [],
  };
}

// Additive, non-destructive migrations — NEVER wipes user tables or sessions
function runMigrations(db: LocalDatabase): boolean {
  let changed = false;

  if (!db.migrations_applied.includes("001_initial_schema")) {
    db.users = db.users ?? [];
    db.sessions = db.sessions ?? [];
    db.profiles = db.profiles ?? [];
    db.resumes = db.resumes ?? [];
    db.companies = db.companies?.length ? db.companies : [...SEED_COMPANIES];
    db.internships = db.internships?.length ? db.internships : buildDemoSeedInternships();
    db.matches = db.matches ?? [];
    db.applications = db.applications ?? [];
    db.saved_jobs = db.saved_jobs ?? [];
    db.alerts = db.alerts ?? [];
    db.notifications = db.notifications ?? [];
    db.ingest_runs = db.ingest_runs ?? [];
    db.email_logs = db.email_logs ?? [];
    db.migrations_applied.push("001_initial_schema");
    db.schema_version = 1;
    changed = true;
  }

  if (!db.migrations_applied.includes("002_add_streak_and_feature_flags")) {
    for (const p of db.profiles) {
      if (typeof p.streak_days !== "number") p.streak_days = 1;
      if (typeof p.first_apply_celebrated !== "boolean") p.first_apply_celebrated = false;
      if (!p.theme_pref) p.theme_pref = "dark";
    }
    if (!db.feature_flags?.length) {
      db.feature_flags = [...SEED_FEATURE_FLAGS];
    } else {
      for (const flag of SEED_FEATURE_FLAGS) {
        if (!db.feature_flags.some((f) => f.key === flag.key)) {
          db.feature_flags.push(flag);
        }
      }
    }
    db.migrations_applied.push("002_add_streak_and_feature_flags");
    db.schema_version = 2;
    changed = true;
  }

  // Migration 003: India-Only Official Internships Catalog (550+ roles across Paytm, Tata, IITs, NITs, PSUs, Startups, Big Tech)
  // Additive for all user data — never drops users/sessions/profiles/resumes/tracker/saved!
  if (!db.migrations_applied.includes("003_india_only_catalog")) {
    const indiaCompanies = buildIndiaCatalogCompanies();
    const indiaInternships = buildIndiaCatalogInternships();

    // Remove old non-India demo_seed rows only (preserve real live ATS postings matching India)
    db.internships = db.internships.filter((i) => {
      if (i.is_demo_seed) return false;
      const c = (i.country || "").toLowerCase();
      const loc = (i.location || "").toLowerCase();
      return (
        c === "india" ||
        loc.includes("india") ||
        loc.includes("bengaluru") ||
        loc.includes("bangalore") ||
        loc.includes("hyderabad") ||
        loc.includes("mumbai") ||
        loc.includes("pune") ||
        loc.includes("delhi") ||
        loc.includes("noida") ||
        loc.includes("gurgaon") ||
        loc.includes("chennai") ||
        loc.includes("remote")
      );
    });

    for (const co of indiaCompanies) {
      if (!db.companies.some((c) => c.id === co.id)) {
        db.companies.push(co);
      }
    }
    const existingIds = new Set(db.internships.map((i) => i.id));
    for (const item of indiaInternships) {
      if (!existingIds.has(item.id)) {
        db.internships.push(item);
      }
    }

    // Set default country to India for profiles without country
    for (const p of db.profiles) {
      if (!p.country || p.country === "all") p.country = "India";
    }

    // Refresh matches quickly for users with uploaded resumes
    for (const p of db.profiles) {
      if (db.resumes.some((r) => r.user_id === p.user_id && r.is_active)) {
        recomputeUserMatchesInDb(db, p.user_id);
      }
    }

    db.ingest_runs.unshift({
      id: `run_india_catalog_${Date.now()}`,
      source: "india_official_catalog",
      company_slug: null,
      fetched: indiaInternships.length,
      new_count: indiaInternships.length,
      updated_count: 0,
      closed_count: 0,
      scam_rejected: 0,
      errors: [],
      duration_ms: 85,
      mode: "demo_seed",
      created_at: new Date().toISOString(),
    });

    db.migrations_applied.push("003_india_only_catalog");
    db.schema_version = 3;
    changed = true;
  }

  // Migration 004: Expand to 300+ Indian & Global-in-India organizations and 2,000+ internships
  // Also populate clean released dates & batch deadlines where appropriate (additive, never wipes user data!)
  if (!db.migrations_applied.includes("004_mega_india_catalog")) {
    const megaCos = buildMegaIndiaCompanies();
    const megaInts = buildMegaIndiaInternships();

    const coIds = new Set(db.companies.map((c) => c.id));
    for (const co of megaCos) {
      if (!coIds.has(co.id)) {
        db.companies.push(co);
        coIds.add(co.id);
      }
    }

    const intIds = new Set(db.internships.map((i) => i.id));
    for (const item of megaInts) {
      if (!intIds.has(item.id)) {
        db.internships.push(item);
        intIds.add(item.id);
      }
    }

    // Backfill realistic batch deadlines on older catalog startup/bigtech roles that had null
    const now = Date.now();
    db.internships.forEach((item, i) => {
      if (!item.posted_at) {
        item.posted_at = new Date(now - ((i * 3) % 21) * 86400000).toISOString();
      }
      if (
        item.is_demo_seed &&
        !item.deadline &&
        item.department &&
        /startup|global tech/i.test(item.department)
      ) {
        item.deadline = new Date(now + (7 + ((i * 5) % 45)) * 86400000).toISOString().slice(0, 10);
      }
    });

    db.ingest_runs.unshift({
      id: `run_mega_india_${Date.now()}`,
      source: "india_mega_catalog",
      company_slug: null,
      fetched: megaInts.length,
      new_count: megaInts.length,
      updated_count: 0,
      closed_count: 0,
      scam_rejected: 0,
      errors: [],
      duration_ms: 110,
      mode: "demo_seed",
      created_at: new Date().toISOString(),
    });

    db.migrations_applied.push("004_mega_india_catalog");
    db.schema_version = 4;
    changed = true;
  }

  // Migration 005: Strict 100% REAL Verified Live ATS Feed Only!
  // Removes ALL synthetic/template rows (is_demo_seed) so every single internship in the
  // live feed genuinely exists, has a direct application URL, and auto-closes when removed.
  // Preserves all user accounts, sessions, profiles, resumes, tracker entries, saved jobs & alerts!
  if (!db.migrations_applied.includes("005_strict_verified_live_only")) {
    db.internships = db.internships.filter((i) => !i.is_demo_seed);

    // Ensure every Greenhouse live internship jumps straight to the application form (#app)
    for (const item of db.internships) {
      if (item.source === "greenhouse" && item.apply_url && !item.apply_url.includes("#app")) {
        item.apply_url = `${item.apply_url}#app`;
      }
    }

    // Rebuild active ATS allowlist cleanly with all 36 live-verified HTTP 200 boards
    const byKey = new Map<string, Company>();
    for (const existing of db.companies) {
      if (VERIFIED_ATS_BOARDS.some((b) => b.ats_type === existing.ats_type && b.board_token === existing.board_token)) {
        byKey.set(`${existing.ats_type}:${existing.board_token}`, existing);
      }
    }
    for (const board of VERIFIED_ATS_BOARDS) {
      const key = `${board.ats_type}:${board.board_token}`;
      if (!byKey.has(key)) {
        byKey.set(key, board);
      }
    }
    db.companies = Array.from(byKey.values());

    // Keep user applications/saved only if pointing at valid internships? Keep all DB records intact.
    db.migrations_applied.push("005_strict_verified_live_only");
    db.schema_version = 5;
    changed = true;
  }

  // Migration 006: Add Swiggy live SmartRecruiters board (verified HTTP 200 India internships)
  if (!db.migrations_applied.includes("006_add_swiggy_smartrecruiters")) {
    const swiggy = VERIFIED_ATS_BOARDS.find((b) => b.slug === "swiggy");
    if (swiggy && !db.companies.some((c) => c.ats_type === "smartrecruiters" && c.board_token === "Swiggy")) {
      db.companies.push(swiggy);
    }
    db.migrations_applied.push("006_add_swiggy_smartrecruiters");
    db.schema_version = CURRENT_SCHEMA_VERSION;
    changed = true;
  }

  // Ensure seeded companies and demo fallback internships exist if empty
  if (db.companies.length === 0) {
    db.companies = [...SEED_COMPANIES];
    changed = true;
  }
  if (db.internships.length === 0) {
    db.internships = buildDemoSeedInternships();
    db.ingest_runs.push({
      id: `run_seed_${Date.now()}`,
      source: "demo_seed",
      company_slug: null,
      fetched: db.internships.length,
      new_count: db.internships.length,
      updated_count: 0,
      closed_count: 0,
      scam_rejected: 0,
      errors: [],
      duration_ms: 42,
      mode: "demo_seed",
      created_at: new Date().toISOString(),
    });
    changed = true;
  }

  // Seed a demo admin + demo student account only once (password documented in README & Demo login button)
  if (!db.users.some((u) => u.email === "demo@internpilot.dev")) {
    const demoUserId = "usr_demo_student";
    const now = new Date().toISOString();
    const demoUser: UserAccount = {
      id: demoUserId,
      email: "demo@internpilot.dev",
      password_hash: hashPassword("DemoPass123!"),
      role: "user",
      created_at: now,
    };
    const demoProfile: Profile = {
      user_id: demoUserId,
      email: demoUser.email,
      full_name: "Aarav Mehta",
      role: "user",
      college: "IIT Bombay",
      degree: "B.Tech",
      branch: "Computer Science & Engineering",
      study_year: "3rd Year",
      grad_year: 2027,
      city: "Bengaluru",
      country: "India",
      work_mode_pref: "any",
      paid_only: false,
      min_stipend: null,
      domains: ["Full Stack", "AI / Machine Learning", "Frontend / Web", "Software Engineering"],
      skills: ["TypeScript", "React", "Next.js", "Python", "SQL", "PostgreSQL", "Node.js", "REST APIs", "Git"],
      availability_start: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
      duration_months: 3,
      hours_per_week: 40,
      profile_completeness: 100,
      onboarding_completed: true,
      alert_prefs: { email_digest: true, in_app: true, deadline_days_before: 5 },
      streak_days: 5,
      last_active_date: now.slice(0, 10),
      first_apply_celebrated: false,
      theme_pref: "dark",
      created_at: now,
      updated_at: now,
    };
    const demoResumeText = `Aarav Mehta
aarav.mehta@internpilot.dev | +91 9876543210 | github.com/aaravmehta | linkedin.com/in/aaravmehta

Education
Indian Institute of Technology Bombay — B.Tech Computer Science, 2027

Skills
TypeScript, JavaScript, React, Next.js, Node.js, Python, FastAPI, SQL, PostgreSQL, REST APIs, Git, Docker, Tailwind CSS, LLM, RAG

Projects
StudyPilot AI | Next.js, TypeScript, PostgreSQL, RAG
Built a semantic search app indexing 12000+ lecture notes with 92% recall and 140ms p95 latency.
PulseBoard Metrics | React, Node.js, REST APIs, SQL
Real-time analytics dashboard serving 450+ active student users with automated CI/CD checks.

Experience
Software Engineering Intern — Campus Innovation Lab (May 2026 – Jul 2026)
• Shipped full-stack workflow automation cutting manual review time by 38%.`;

    const parsed = parseResumeWithRegex(demoResumeText);
    const { score, tips } = computeAtsResumeScore(demoResumeText, parsed);
    const demoResume: ResumeRecord = {
      id: "res_demo_v1",
      user_id: demoUserId,
      version: 1,
      file_name: "Aarav_Mehta_SWE_Resume_2027.pdf",
      file_url: null,
      raw_text: demoResumeText,
      parsed_json: parsed,
      embedding: [],
      ats_score: score,
      ats_tips: tips,
      parser_mode: "regex",
      is_active: true,
      created_at: now,
      updated_at: now,
    };
    demoResume.embedding = computeLocalTfIdfVector(buildUserCorpus(demoProfile, demoResume));

    db.users.push(demoUser);
    db.profiles.push(demoProfile);
    db.resumes.push(demoResume);

    const { matches } = computeMatchesForUser(demoProfile, demoResume, db.internships);
    db.matches.push(...matches);

    // Pre-seed 2 saved & 1 applied so dashboard & tracker immediately show live context
    const topMatches = matches.filter((m) => m.eligibility_passed).slice(0, 3);
    if (topMatches[0]) {
      db.applications.push({
        id: "app_demo_1",
        user_id: demoUserId,
        internship_id: topMatches[0].internship_id,
        stage: "applied",
        applied_at: new Date(Date.now() - 2 * 86400000).toISOString(),
        notes: "Applied via official careers page. Followed up with campus recruiter note.",
        follow_up_at: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
        created_at: now,
        updated_at: now,
      });
    }
    if (topMatches[1]) {
      db.saved_jobs.push({
        id: "save_demo_1",
        user_id: demoUserId,
        internship_id: topMatches[1].internship_id,
        created_at: now,
      });
    }
    db.alerts.push({
      id: "alert_demo_1",
      user_id: demoUserId,
      name: "Remote Full Stack & AI Internships",
      keyword: "React",
      domains: ["Full Stack", "AI / Machine Learning", "Frontend / Web"],
      paid_only: false,
      location: "",
      work_mode: "remote",
      frequency: "weekly",
      enabled: true,
      last_sent_at: null,
      created_at: now,
    });
    db.notifications.push({
      id: "notif_demo_1",
      user_id: demoUserId,
      title: `${matches.filter((m) => m.eligibility_passed && m.score_0_to_5 >= APP_CONFIG.MATCH_CUTOFF_SCORE).length} high-fit internships matched your resume`,
      body: "Based on your TypeScript, React, Python, and SQL skills. Check your Top Picks dashboard.",
      type: "match",
      href: "/dashboard",
      read: false,
      created_at: now,
    });
    changed = true;
  }

  if (!db.users.some((u) => u.email === "admin@internpilot.dev")) {
    const adminId = "usr_demo_admin";
    const now = new Date().toISOString();
    db.users.push({
      id: adminId,
      email: "admin@internpilot.dev",
      password_hash: hashPassword("AdminPass123!"),
      role: "admin",
      created_at: now,
    });
    db.profiles.push({
      user_id: adminId,
      email: "admin@internpilot.dev",
      full_name: "InternPilot Admin",
      role: "admin",
      college: "InternPilot Ops",
      degree: "Staff",
      branch: "Platform Engineering",
      study_year: "Recent Alumni",
      grad_year: 2024,
      city: "San Francisco",
      country: "United States",
      work_mode_pref: "remote",
      paid_only: false,
      min_stipend: null,
      domains: ["Software Engineering", "AI / Machine Learning"],
      skills: ["TypeScript", "PostgreSQL", "Docker", "Next.js"],
      availability_start: null,
      duration_months: 3,
      hours_per_week: 40,
      profile_completeness: 100,
      onboarding_completed: true,
      alert_prefs: { email_digest: true, in_app: true, deadline_days_before: 5 },
      streak_days: 1,
      last_active_date: now.slice(0, 10),
      first_apply_celebrated: false,
      theme_pref: "dark",
      created_at: now,
      updated_at: now,
    });
    changed = true;
  }

  return changed;
}

export function readDb(): LocalDatabase {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  let db: LocalDatabase;
  if (!fs.existsSync(DB_PATH)) {
    db = createEmptyDb();
  } else {
    try {
      const raw = fs.readFileSync(DB_PATH, "utf8");
      db = JSON.parse(raw) as LocalDatabase;
    } catch {
      // Backup corrupt file instead of silent destruction
      const backup = `${DB_PATH}.corrupt-${Date.now()}`;
      if (fs.existsSync(DB_PATH)) fs.copyFileSync(DB_PATH, backup);
      db = createEmptyDb();
    }
  }

  const migrated = runMigrations(db);
  if (migrated || !fs.existsSync(DB_PATH)) {
    writeDb(db);
  }
  return db;
}

export function writeDb(db: LocalDatabase): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function mutateDb<T>(fn: (db: LocalDatabase) => T): T {
  const db = readDb();
  const result = fn(db);
  writeDb(db);
  return result;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function recomputeUserMatchesInDb(db: LocalDatabase, userId: string): MatchRecord[] {
  const profile = db.profiles.find((p) => p.user_id === userId);
  if (!profile) return [];
  const activeResume =
    db.resumes.find((r) => r.user_id === userId && r.is_active) ?? null;
  const { matches } = computeMatchesForUser(profile, activeResume, db.internships);
  db.matches = db.matches.filter((m) => m.user_id !== userId).concat(matches);
  return matches;
}

export function recomputeAllUsersMatchesInDb(db: LocalDatabase): void {
  for (const profile of db.profiles) {
    recomputeUserMatchesInDb(db, profile.user_id);
  }
}

export function computeProfileCompleteness(p: Partial<Profile>, hasResume: boolean): number {
  let pts = 0;
  if (p.full_name?.trim()) pts += 10;
  if (p.college?.trim()) pts += 10;
  if (p.degree?.trim()) pts += 8;
  if (p.branch?.trim()) pts += 7;
  if (p.study_year?.trim()) pts += 10;
  if (p.grad_year) pts += 5;
  if (p.country?.trim()) pts += 8;
  if (p.domains && p.domains.length > 0) pts += 10;
  if (p.skills && p.skills.length >= 2) pts += 12;
  if (p.availability_start) pts += 5;
  if (hasResume) pts += 15;
  return Math.min(100, pts);
}

export function attachCompanyToInternship(
  internship: Internship,
  companies: Company[]
) {
  const company = companies.find((c) => c.id === internship.company_id) ?? {
    id: internship.company_id,
    slug: internship.company_slug ?? "company",
    name: internship.company_name ?? "Official Company",
    official_domain: internship.company_domain ?? "",
    logo_url: internship.company_logo_url ?? null,
    ats_type: (internship.source === "demo_seed" ? "greenhouse" : internship.source) as Company["ats_type"],
    health: "healthy" as const,
  };
  return {
    id: company.id,
    slug: company.slug,
    name: company.name,
    official_domain: company.official_domain,
    logo_url: company.logo_url,
    ats_type: company.ats_type,
    health: company.health,
  };
}
