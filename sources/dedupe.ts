// Fuzzy Deduplication Engine (Levenshtein similarity + trust-score winner merge)
// Dedupe key: (normalized_company_name + normalized_title + location + stipend_range)

import type { UnifiedInternship } from "./schema";

export interface DedupeResult {
  items: UnifiedInternship[];
  inputCount: number;
  duplicatesRemoved: number;
  mergedPairs: number;
}

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b(pvt\.?|private|ltd\.?|limited|inc\.?|llc|india|technologies|solutions|corp\.?)\b/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

export function stringSimilarity(a: string, b: string): number {
  const na = normalizeText(a);
  const nb = normalizeText(b);
  if (!na && !nb) return 1;
  const maxLen = Math.max(na.length, nb.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(na, nb) / maxLen;
}

function stipendBucket(item: UnifiedInternship): string {
  if (item.stipend_min === null && item.stipend_max === null) return "none";
  return `${Math.round((item.stipend_min ?? 0) / 1000)}-${Math.round((item.stipend_max ?? 0) / 1000)}`;
}

function buildCompositeKey(item: UnifiedInternship): string {
  const co = normalizeText(item.company);
  const title = normalizeText(item.title);
  const loc = item.is_remote ? "remote" : normalizeText(`${item.location_city} ${item.location_state}`);
  return `${co}|${title}|${loc}|${stipendBucket(item)}`;
}

function mergeRecords(winner: UnifiedInternship, loser: UnifiedInternship): UnifiedInternship {
  const mergedTags = Array.from(new Set([...winner.tags, ...loser.tags]));
  const bestDesc =
    (winner.description?.length ?? 0) >= (loser.description?.length ?? 0)
      ? winner.description
      : loser.description;

  return {
    ...winner,
    description: bestDesc,
    company_logo: winner.company_logo ?? loser.company_logo,
    stipend_min: winner.stipend_min ?? loser.stipend_min,
    stipend_max: winner.stipend_max ?? loser.stipend_max,
    duration_months: winner.duration_months ?? loser.duration_months,
    deadline: winner.deadline ?? loser.deadline,
    posted_date: winner.posted_date ?? loser.posted_date,
    is_verified: winner.is_verified || loser.is_verified,
    tags: mergedTags,
  };
}

export function deduplicateInternships(
  input: UnifiedInternship[],
  fuzzyThreshold = 0.88
): DedupeResult {
  // Fast exact-key map + bucketed fuzzy Levenshtein scan within same normalized company
  const exactMap = new Map<string, UnifiedInternship>();
  let duplicatesRemoved = 0;
  let mergedPairs = 0;

  for (const item of input) {
    const key = buildCompositeKey(item);
    const existing = exactMap.get(key);
    if (existing) {
      const winner = existing.trust_score >= item.trust_score ? existing : item;
      const loser = winner === existing ? item : existing;
      exactMap.set(key, mergeRecords(winner, loser));
      duplicatesRemoved++;
      mergedPairs++;
    } else {
      exactMap.set(key, item);
    }
  }

  // Secondary fuzzy pass grouped by normalized company name for O(k^2) tiny groups
  const byCompany = new Map<string, UnifiedInternship[]>();
  for (const item of exactMap.values()) {
    const cKey = normalizeText(item.company);
    const bucket = byCompany.get(cKey) ?? [];
    bucket.push(item);
    byCompany.set(cKey, bucket);
  }

  const finalItems: UnifiedInternship[] = [];
  for (const bucket of byCompany.values()) {
    const kept: UnifiedInternship[] = [];
    for (const candidate of bucket) {
      const matchIdx = kept.findIndex((k) => {
        const sameLoc =
          k.is_remote === candidate.is_remote &&
          stringSimilarity(k.location_city, candidate.location_city) >= 0.8;
        if (!sameLoc) return false;
        const titleSim = stringSimilarity(k.title, candidate.title);
        return titleSim >= fuzzyThreshold;
      });
      if (matchIdx >= 0) {
        const current = kept[matchIdx];
        const winner = current.trust_score >= candidate.trust_score ? current : candidate;
        const loser = winner === current ? candidate : current;
        kept[matchIdx] = mergeRecords(winner, loser);
        duplicatesRemoved++;
        mergedPairs++;
      } else {
        kept.push(candidate);
      }
    }
    finalItems.push(...kept);
  }

  return {
    items: finalItems,
    inputCount: input.length,
    duplicatesRemoved,
    mergedPairs,
  };
}
