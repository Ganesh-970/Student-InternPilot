import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TO_INR_RATE: Record<string, number> = {
  INR: 1,
  USD: 84,
  EUR: 91,
  GBP: 106,
  CAD: 61,
  AUD: 55,
  SGD: 63,
  CHF: 96,
  JPY: 0.55,
};

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatStipend(
  paid: boolean | null,
  min: number | null,
  max: number | null,
  currency: string | null,
  period: string | null
): string {
  if (paid === false) return "Unpaid";
  if (min === null && max === null) {
    return paid === true ? "Paid (₹ not disclosed)" : "Stipend not disclosed";
  }
  const cur = (currency || "INR").toUpperCase();
  const rate = TO_INR_RATE[cur] ?? 84;
  const minInr = min !== null ? min * rate : null;
  const maxInr = max !== null ? max * rate : null;
  const approxNote = cur !== "INR" ? " (approx)" : "";
  const per =
    period === "hourly"
      ? "/hr"
      : period === "monthly"
      ? "/mo"
      : period === "yearly"
      ? "/yr"
      : period === "total"
      ? " total"
      : period
      ? `/${period}`
      : "";
  if (minInr !== null && maxInr !== null && Math.round(minInr) !== Math.round(maxInr)) {
    return `${formatInr(minInr)} – ${formatInr(maxInr)}${per}${approxNote}`;
  }
  return `${formatInr(minInr ?? maxInr ?? 0)}${per}${approxNote}`;
}

export function formatRelativeDate(iso: string | null | undefined): string {
  if (!iso) return "Recently";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "1d ago";
  if (diffDays < 30) return `${diffDays}d ago`;
  const months = Math.floor(diffDays / 30);
  return months === 1 ? "1mo ago" : `${months}mo ago`;
}

export function daysUntil(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return Math.ceil((date.getTime() - Date.now()) / 86400000);
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&#x2F;/gi, "/")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&");
}

export function sanitizeHtml(input: string): string {
  // Decode entity-encoded HTML (common in Greenhouse API responses), then strip dangerous tags/attrs
  const decoded = /&(lt|gt|quot|#39|nbsp);/i.test(input) ? decodeHtmlEntities(input) : input;
  return decoded
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "")
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, "")
    .replace(/javascript:/gi, "");
}

export function csvEscape(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function getCompanyInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function generateId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
