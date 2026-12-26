// Hybrid embeddings: Gemini text-embedding-004 when GEMINI_API_KEY is configured,
// graceful deterministic TF-IDF / hashed n-gram vector cosine fallback otherwise.

const FALLBACK_DIM = 192;

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were", "have", "has",
  "had", "will", "would", "could", "should", "about", "into", "your", "our", "you", "their",
  "they", "them", "been", "being", "also", "more", "some", "such", "than", "then", "when",
  "where", "which", "while", "who", "what", "not", "but", "can", "may", "all", "any", "per",
  "via", "etc", "who", "new", "work", "working", "team", "role", "job", "company", "year",
  "years", "strong", "experience", "using", "based", "build", "building", "help", "support",
]);

function fnv1aHash(str: string, seed = 2166136261): number {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export function tokenizeForEmbedding(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/c\+\+/g, "cplusplus")
    .replace(/c#/g, "csharp")
    .replace(/node\.js/g, "nodejs")
    .replace(/next\.js/g, "nextjs")
    .replace(/vue\.js/g, "vuejs")
    .replace(/a\/b/g, "abtest")
    .replace(/ci\/cd/g, "cicd")
    .replace(/ui\/ux/g, "uiux")
    .replace(/[^a-z0-9\s]/g, " ");

  const raw = cleaned.split(/\s+/).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const bigrams: string[] = [];
  for (let i = 0; i < raw.length - 1; i++) {
    bigrams.push(`${raw[i]}_${raw[i + 1]}`);
  }
  return [...raw, ...bigrams];
}

export function computeLocalTfIdfVector(text: string, dim = FALLBACK_DIM): number[] {
  const vec = new Array<number>(dim).fill(0);
  const tokens = tokenizeForEmbedding(text);
  if (tokens.length === 0) return vec;

  const counts = new Map<string, number>();
  for (const t of tokens) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }

  for (const [token, count] of counts.entries()) {
    // Sublinear TF weighting, mild boost for bigrams and longer domain terms
    const tf = 1 + Math.log(count);
    const weight = token.includes("_") ? tf * 0.75 : tf * (token.length >= 5 ? 1.15 : 1.0);
    const bucket = fnv1aHash(token) % dim;
    const sign = (fnv1aHash(token, 1337) & 1) === 0 ? 1 : -1;
    vec[bucket] += sign * weight;
  }

  return normalizeVector(vec);
}

export function normalizeVector(vec: number[]): number[] {
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) normSq += vec[i] * vec[i];
  const norm = Math.sqrt(normSq);
  if (norm === 0) return vec;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length === 0 || b.length === 0) return 0;
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;
  // Clamp signed hash cosine into [0, 1] sensibly
  return Math.max(0, Math.min(1, dot / denom));
}

export function computeTokenJaccard(textA: string, textB: string): number {
  const setA = new Set(tokenizeForEmbedding(textA).filter((t) => !t.includes("_")));
  const setB = new Set(tokenizeForEmbedding(textB).filter((t) => !t.includes("_")));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersect = 0;
  for (const t of setA) {
    if (setB.has(t)) intersect++;
  }
  return intersect / Math.min(setA.size, setB.size);
}

export async function generateEmbedding(text: string): Promise<{ vector: number[]; provider: "gemini" | "tfidf" }> {
  const trimmed = text.trim().slice(0, 8000);
  if (!trimmed) {
    return { vector: new Array(FALLBACK_DIM).fill(0), provider: "tfidf" };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "models/text-embedding-004",
            content: { parts: [{ text: trimmed }] },
          }),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as { embedding?: { values?: number[] } };
        const values = data.embedding?.values;
        if (Array.isArray(values) && values.length > 0) {
          return { vector: normalizeVector(values), provider: "gemini" };
        }
      }
    } catch {
      // Graceful fallback to local TF-IDF vector
    }
  }

  return { vector: computeLocalTfIdfVector(trimmed), provider: "tfidf" };
}
