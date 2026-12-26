import { SKILL_CATALOG } from "../config";
import type { WorkMode } from "../types";

// --- 1. Scam Red-Flag Detection (Hard Rule 2) ---
const SCAM_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "registration fee", regex: /\b(registration|application|processing)\s+fee\b/i },
  { label: "pay for training", regex: /\bpay\s+(for|a\s+fee\s+for)\s+(training|internship|certificate|placement)\b/i },
  { label: "security deposit", regex: /\b(security|refundable)\s+deposit\b/i },
  { label: "upfront payment", regex: /\b(upfront|advance)\s+(payment|fee|charge)\b/i },
  { label: "wire transfer / crypto", regex: /\b(western union|wire transfer|buy\s+crypto|send\s+money\s+to\s+apply)\b/i },
  { label: "paid certificate required", regex: /\bpurchase\s+(a\s+)?(certificate|kit|starter\s+pack)\b/i },
];

export function detectScamRedFlags(text: string): string[] {
  const hits: string[] = [];
  for (const p of SCAM_PATTERNS) {
    if (p.regex.test(text)) hits.push(p.label);
  }
  return hits;
}

// --- 2. Internship Role Classifier ---
const INTERN_INCLUDE_REGEX =
  /\b(intern|internship|co-op|coop|trainee|summer\s+analyst|apprentice|student\s+placement|industrial\s+placement|university\s+grad.*intern|research\s+intern|engineering\s+intern)\b/i;

const SENIOR_EXCLUDE_REGEX =
  /\b(senior|sr\.?|staff|principal|director|vp|vice\s+president|head\s+of|chief|manager\s+of\s+engineering|lead\s+engineer|architect|distinguished)\b/i;

const INTERN_TITLE_OVERRIDE_REGEX = /\b(intern|internship|co-op|coop|trainee|apprentice)\b/i;

export function isInternshipRole(
  title: string,
  description: string,
  employmentType?: string | null
): boolean {
  const titleMatches = INTERN_TITLE_OVERRIDE_REGEX.test(title);
  const titleIsSenior = SENIOR_EXCLUDE_REGEX.test(title) || /\bsenior\s+executive\b/i.test(title);
  if (titleIsSenior && !titleMatches) return false;
  if (employmentType && /\bintern/i.test(employmentType)) {
    return true;
  }
  if (titleMatches) return !/\bintern\s+program\s+(manager|lead|coordinator|recruiter)\b/i.test(title);

  // Secondary check on title variants like "Summer Analyst" or "Placement"
  if (INTERN_INCLUDE_REGEX.test(title) && !titleIsSenior) return true;

  // Careful description check (avoid flagging full-time roles mentioning "mentor interns")
  const mentionsMentoringOnly = /\b(mentor|manage|lead|oversee|hire|recruit)\s+(our\s+)?interns\b/i.test(description);
  if (mentionsMentoringOnly) return false;
  return false;
}

// --- 3. Plain-text HTML stripping ---
export function htmlToPlainText(html: string): string {
  return html
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// --- 4. Skill Extraction (Required vs Nice-to-Have) ---
const EXTRA_SKILL_ALIASES: Record<string, string> = {
  ts: "TypeScript",
  js: "JavaScript",
  golang: "Go",
  postgres: "PostgreSQL",
  k8s: "Kubernetes",
  nextjs: "Next.js",
  nodejs: "Node.js",
  "react.js": "React",
  reactjs: "React",
  sklearn: "Scikit-learn",
  "machine learning": "PyTorch",
  "large language model": "LLM",
  llms: "LLM",
  "rest api": "REST APIs",
  tailwind: "Tailwind CSS",
  "design system": "Design Systems",
};

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractSkillsFromText(text: string): string[] {
  const found = new Set<string>();
  const lower = text.toLowerCase();

  for (const skill of SKILL_CATALOG) {
    const sLow = skill.toLowerCase();
    // Handle short tokens like C, R, Go carefully
    if (skill.length <= 2) {
      const rx = new RegExp(`(?:^|[^a-zA-Z0-9+#])${escapeRegex(skill)}(?:$|[^a-zA-Z0-9+#])`);
      if (rx.test(text)) found.add(skill);
    } else if (sLow === "c++" || sLow === "c#") {
      if (lower.includes(sLow)) found.add(skill);
    } else {
      const rx = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(sLow)}(?:$|[^a-z0-9])`, "i");
      if (rx.test(text)) found.add(skill);
    }
  }

  for (const [alias, canonical] of Object.entries(EXTRA_SKILL_ALIASES)) {
    const rx = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(alias)}(?:$|[^a-z0-9])`, "i");
    if (rx.test(text)) found.add(canonical);
  }

  return Array.from(found);
}

export function splitRequiredAndNiceSkills(description: string): {
  required: string[];
  niceToHave: string[];
  all: string[];
} {
  const niceMarker = /\b(nice[\s-]to[\s-]have|bonus\s+points?|preferred\s+qualifications?|pluses?|plus\s+if\s+you|extra\s+credit|optional)\b/i;
  const match = niceMarker.exec(description);

  if (!match) {
    const all = extractSkillsFromText(description);
    return { required: all, niceToHave: [], all };
  }

  const reqText = description.slice(0, match.index);
  const niceText = description.slice(match.index);
  const required = extractSkillsFromText(reqText);
  const reqSet = new Set(required.map((s) => s.toLowerCase()));
  const niceToHave = extractSkillsFromText(niceText).filter((s) => !reqSet.has(s.toLowerCase()));
  const all = [...required, ...niceToHave];
  return { required, niceToHave, all };
}

// --- 5. Compensation / Stipend Extractor (Never invent numbers!) ---
export interface ExtractedComp {
  paid: boolean | null;
  min: number | null;
  max: number | null;
  currency: string | null;
  period: string | null;
}

export function extractCompensation(text: string): ExtractedComp {
  if (/\b(unpaid|volunteer\s+internship|no\s+monetary\s+compensation)\b/i.test(text)) {
    return { paid: false, min: null, max: null, currency: null, period: null };
  }

  const currencyMap: Array<{ rx: RegExp; code: string }> = [
    { rx: /\$|USD/i, code: "USD" },
    { rx: /€|EUR/i, code: "EUR" },
    { rx: /£|GBP/i, code: "GBP" },
    { rx: /₹|INR|Rs\.?/i, code: "INR" },
    { rx: /CA\$|CAD/i, code: "CAD" },
  ];

  // Match ranges like "$45 - $60 per hour", "$7,500–$9,000/month", "₹40,000 - ₹60,000/mo"
  const rangeRx =
    /(\$|€|£|₹|USD\s?|EUR\s?|GBP\s?|INR\s?|CAD\s?|CA\$)\s*(\d[\d,]*(?:\.\d+)?)\s*(?:k)?\s*(?:–|—|-|to)\s*(?:\$|€|£|₹|USD\s?|EUR\s?|GBP\s?|INR\s?|CAD\s?|CA\$)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\s*(?:\/|\s*per\s*|\s+a\s+)?(hour|hr|hourly|month|mo|monthly|year|yr|annually|annual|week|wk|weekly)?/i;

  const rm = rangeRx.exec(text);
  if (rm) {
    const sym = rm[1];
    let min = parseFloat(rm[2].replace(/,/g, ""));
    let max = parseFloat(rm[3].replace(/,/g, ""));
    if (rm[4]?.toLowerCase() === "k") {
      min *= min < 1000 ? 1000 : 1;
      max *= max < 1000 ? 1000 : 1;
    }
    if (min > 0 && max >= min && max < 5000000) {
      const currency = currencyMap.find((c) => c.rx.test(sym))?.code ?? "USD";
      const rawPeriod = (rm[5] || "").toLowerCase();
      let period: string | null = null;
      if (/^(hour|hr|hourly)$/.test(rawPeriod)) period = "hourly";
      else if (/^(month|mo|monthly)$/.test(rawPeriod)) period = "monthly";
      else if (/^(year|yr|annual|annually)$/.test(rawPeriod)) period = "yearly";
      else if (/^(week|wk|weekly)$/.test(rawPeriod)) period = "weekly";
      else if (max <= 250) period = "hourly";
      else if (max <= 25000) period = "monthly";
      else period = "yearly";

      return { paid: true, min: Math.round(min), max: Math.round(max), currency, period };
    }
  }

  // Single figure like "$55/hr" or "$8,000 per month"
  const singleRx =
    /(\$|€|£|₹|USD\s?|INR\s?|EUR\s?|GBP\s?)\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\s*(?:\/|\s*per\s*|\s+a\s+)(hour|hr|hourly|month|mo|monthly|year|yr|week|wk)/i;
  const sm = singleRx.exec(text);
  if (sm) {
    let val = parseFloat(sm[2].replace(/,/g, ""));
    if (sm[3]?.toLowerCase() === "k" && val < 1000) val *= 1000;
    const currency = currencyMap.find((c) => c.rx.test(sm[1]))?.code ?? "USD";
    const rp = sm[4].toLowerCase();
    const period = /^(hour|hr|hourly)$/.test(rp)
      ? "hourly"
      : /^(month|mo|monthly)$/.test(rp)
      ? "monthly"
      : /^(week|wk)$/.test(rp)
      ? "weekly"
      : "yearly";
    if (val > 0 && val < 5000000) {
      return { paid: true, min: Math.round(val), max: Math.round(val), currency, period };
    }
  }

  if (/\b(paid\s+internship|competitive\s+stipend|monthly\s+stipend|competitive\s+compensation)\b/i.test(text)) {
    return { paid: true, min: null, max: null, currency: null, period: null };
  }

  return { paid: null, min: null, max: null, currency: null, period: null };
}

// --- 6. Duration, Work Mode, Country, Domain, Eligibility ---
export function extractDuration(text: string): string | null {
  const m = /\b(\d{1,2})\s*(?:-|to)?\s*(\d{1,2})?\s*(weeks?|months?)\b/i.exec(text);
  if (!m) return null;
  const rawUnit = m[3].toLowerCase();
  const num = m[2] ? Number(m[2]) : Number(m[1]);
  const unit = num === 1 ? rawUnit.replace(/s$/, "") : rawUnit.endsWith("s") ? rawUnit : `${rawUnit}s`;
  if (m[2]) return `${m[1]}–${m[2]} ${unit}`;
  return `${m[1]} ${unit}`;
}

export function inferWorkMode(location: string, text: string, hint?: string | null): WorkMode {
  const combined = `${hint || ""} ${location} ${text.slice(0, 1200)}`.toLowerCase();
  if (hint && /remote/i.test(hint)) return "remote";
  if (hint && /hybrid/i.test(hint)) return "hybrid";
  if (/\b(remote|work\s+from\s+home|distributed|anywhere)\b/.test(location.toLowerCase())) return "remote";
  if (/\bhybrid\b/.test(combined)) return "hybrid";
  if (/\b(fully\s+remote|100%\s+remote|remote-first|remote\s+optional)\b/.test(combined)) return "remote";
  return "onsite";
}

export function inferCountry(location: string): string {
  const l = location.toLowerCase();
  if (/\b(india|bengaluru|bangalore|hyderabad|mumbai|delhi|pune|chennai|noida|gurgaon|gurugram|kolkata|ahmedabad|jaipur|kochi|indore|chandigarh)\b/.test(l)) return "India";
  if (/\b(usa|united states|u\.s\.|san francisco|new york|nyc|seattle|austin|boston|chicago|california|san mateo|palo alto|mountain view|los angeles|denver|atlanta|miami|,\s*(ca|ny|wa|tx|ma|il|co|ga|va|nc|fl|pa|or)\b)\b/.test(l)) return "United States";
  if (/\b(uk|united kingdom|london|cambridge|manchester|edinburgh|glasgow|england|scotland)\b/.test(l)) return "United Kingdom";
  if (/\b(canada|toronto|vancouver|montreal|waterloo|ottawa|calgary|ontario|quebec)\b/.test(l)) return "Canada";
  if (/\b(germany|berlin|munich|hamburg|frankfurt|bavaria)\b/.test(l)) return "Germany";
  if (/\b(france|paris|lyon|toulouse)\b/.test(l)) return "France";
  if (/\b(dublin|ireland|cork|galway)\b/.test(l)) return "Ireland";
  if (/\b(singapore)\b/.test(l)) return "Singapore";
  if (/\b(netherlands|amsterdam|utrecht|rotterdam)\b/.test(l)) return "Netherlands";
  if (/\b(sweden|stockholm|gothenburg|malmo)\b/.test(l)) return "Sweden";
  if (/\b(switzerland|zurich|zürich|geneva|basel)\b/.test(l)) return "Switzerland";
  if (/\b(australia|sydney|melbourne|brisbane|perth)\b/.test(l)) return "Australia";
  if (/\b(japan|tokyo|osaka|kyoto|fukuoka)\b/.test(l)) return "Japan";
  if (/\b(south korea|korea|seoul|busan)\b/.test(l)) return "South Korea";
  if (/\b(uae|united arab emirates|dubai|abu dhabi)\b/.test(l)) return "United Arab Emirates";
  if (/\b(brazil|são paulo|sao paulo|rio de janeiro)\b/.test(l)) return "Brazil";
  if (/\b(mexico|mexico city|cdmx|guadalajara|monterrey)\b/.test(l)) return "Mexico";
  if (/\b(spain|madrid|barcelona|valencia)\b/.test(l)) return "Spain";
  if (/\b(italy|milan|rome|turin)\b/.test(l)) return "Italy";
  if (/\b(poland|warsaw|krakow|kraków|wroclaw|gdansk)\b/.test(l)) return "Poland";
  if (/\b(new zealand|auckland|wellington)\b/.test(l)) return "New Zealand";
  if (/\b(south africa|cape town|johannesburg)\b/.test(l)) return "South Africa";
  if (/\b(israel|tel aviv|jerusalem)\b/.test(l)) return "Israel";
  if (/\b(finland|helsinki)\b/.test(l)) return "Finland";
  if (/\b(norway|oslo)\b/.test(l)) return "Norway";
  if (/\b(denmark|copenhagen)\b/.test(l)) return "Denmark";
  if (/\b(belgium|brussels|antwerp)\b/.test(l)) return "Belgium";
  if (/\b(austria|vienna)\b/.test(l)) return "Austria";
  if (/\b(portugal|lisbon|porto)\b/.test(l)) return "Portugal";
  if (/\b(taiwan|taipei|hsinchu)\b/.test(l)) return "Taiwan";
  if (/\b(philippines|manila|cebu)\b/.test(l)) return "Philippines";
  if (/\b(indonesia|jakarta|bali)\b/.test(l)) return "Indonesia";
  if (/\b(vietnam|ho chi minh|hanoi)\b/.test(l)) return "Vietnam";
  if (/\b(nigeria|lagos|abuja)\b/.test(l)) return "Nigeria";
  if (/\b(kenya|nairobi)\b/.test(l)) return "Kenya";
  if (/\b(argentina|buenos aires)\b/.test(l)) return "Argentina";
  if (/\b(remote|global|worldwide|anywhere|emea|apac|latam)\b/.test(l)) return "Global / Remote";
  return location.split(",").pop()?.trim() || "Global / Remote";
}

function matchDomainText(text: string): string | null {
  if (/\b(machine learning|ml\b|ai\b|llm|nlp|deep learning|applied scientist|computer vision|generative ai)\b/.test(text)) {
    return "AI / Machine Learning";
  }
  if (/\b(research\s+scientist|research\s+intern|phd\s+research)\b/.test(text)) return "Research Science";
  if (/\b(data\s+scien\w*|analytics|data\s+analyst|bi\s+intern|business\s+intelligence)\b/.test(text)) return "Data Science & Analytics";
  if (/\b(product\s+design|ux\b|ui\/ux|interaction\s+design|design\s+intern|brand\s+design)\b/.test(text)) return "Product Design / UX";
  if (/\b(product\s+manage|pm\s+intern|apm\b)\b/.test(text)) return "Product Management";
  if (/\b(security|cybersecurity|appsec|privacy|infosec|trust\s+&\s+safety)\b/.test(text)) return "Security / Privacy";
  if (/\b(devops|sre\b|site\s+reliability|infrastructure|cloud\s+eng|platform\s+eng)\b/.test(text)) return "DevOps / Infrastructure";
  if (/\b(ios\b|android\b|mobile\b|react\s+native|flutter)\b/.test(text)) return "Mobile (iOS / Android)";
  if (/\b(frontend|front-end|front\s+end|ui\s+engineer|web\s+developer)\b/.test(text)) return "Frontend / Web";
  if (/\b(backend|back-end|back\s+end|distributed\s+systems|systems\s+engineer|api\s+engineer)\b/.test(text)) return "Backend / Systems";
  if (/\b(full[\s-]?stack)\b/.test(text)) return "Full Stack";
  if (/\b(quant|quantitative|trading|finance|financial\s+analyst)\b/.test(text)) return "Quantitative / Finance";
  if (/\b(devrel|developer\s+relations|developer\s+advocate)\b/.test(text)) return "Developer Relations";
  if (/\b(operations|strategy|bizops|marketing|growth)\b/.test(text)) return "Operations / Strategy";
  if (/\b(software\s+eng|swe\b|developer)\b/.test(text)) return "Software Engineering";
  return null;
}

export function inferDomain(title: string, description: string, department?: string | null): string {
  return (
    matchDomainText(title.toLowerCase()) ??
    matchDomainText((department || "").toLowerCase()) ??
    matchDomainText(description.slice(0, 600).toLowerCase()) ??
    "Software Engineering"
  );
}

export function extractEligibilityYears(text: string): string[] {
  const years = new Set<string>();
  const l = text.toLowerCase();
  if (/\b(high\s+school|secondary\s+school)\b/.test(l)) years.add("High School");
  if (/\b(freshman|1st\s+year|first\s+year)\b/.test(l)) years.add("1st Year");
  if (/\b(sophomore|2nd\s+year|second\s+year)\b/.test(l)) years.add("2nd Year");
  if (/\b(junior|3rd\s+year|third\s+year|penultimate)\b/.test(l)) years.add("3rd Year");
  if (/\b(senior|4th\s+year|final\s+year|rising\s+senior)\b/.test(l)) years.add("4th Year / Final");
  if (/\b(master|ms\b|m\.s\.|mtech|graduate\s+student|mba)\b/.test(l)) years.add("Masters");
  if (/\b(phd|ph\.d\.|doctoral)\b/.test(l)) years.add("PhD");
  if (/\b(recent\s+grad|alumni)\b/.test(l)) years.add("Recent Alumni");
  if (years.size === 0) {
    return ["2nd Year", "3rd Year", "4th Year / Final", "Masters"];
  }
  return Array.from(years);
}

export function extractDeadline(text: string): string | null {
  const m =
    /\b(?:deadline|apply\s+by|applications?\s+close(?:\s+on)?|closing\s+date)[:\s]+([A-Z][a-z]+\s+\d{1,2},?\s+\d{4}|\d{4}-\d{2}-\d{2})/i.exec(
      text
    );
  if (!m) return null;
  const parsed = new Date(m[1]);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}
