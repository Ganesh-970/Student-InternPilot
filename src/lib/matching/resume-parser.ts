import type { ParsedResume } from "../types";
import { extractSkillsFromText } from "./skill-extractor";

export function parseResumeWithRegex(rawText: string): ParsedResume {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = /[\w.+-]+@[\w-]+\.[\w.-]+/.exec(rawText);
  const phoneMatch = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?)\d{3}[\s-]?\d{4}/.exec(rawText);

  const fullName =
    lines.find((l) => /^[A-Z][a-zA-Z'-]+(?:\s+[A-Z][a-zA-Z'-]+){1,2}$/.test(l) && l.length < 40) ??
    undefined;

  const skills = extractSkillsFromText(rawText);

  // Education extraction
  const education: ParsedResume["education"] = [];
  for (const line of lines) {
    if (/\b(university|institute|college|school of|iit|nit|mit|stanford|berkeley|bits)\b/i.test(line)) {
      const yearMatch = /\b(20\d{2})\b/.exec(line);
      education.push({
        school: line.slice(0, 90),
        degree: /\b(b\.?tech|b\.?s\.?|bachelor|m\.?s\.?|m\.?tech|master|phd|computer science)\b/i.test(line)
          ? line.slice(0, 60)
          : undefined,
        year: yearMatch?.[1],
      });
    }
    if (education.length >= 3) break;
  }

  // Projects extraction
  const projects: ParsedResume["projects"] = [];
  const projIdx = lines.findIndex((l) => /^(projects?|academic projects?|selected projects?)$/i.test(l.replace(/[:\-]/g, "").trim()));
  if (projIdx >= 0) {
    for (let i = projIdx + 1; i < Math.min(lines.length, projIdx + 14); i++) {
      const l = lines[i];
      if (/^(experience|education|skills|certifications|achievements|awards)$/i.test(l.replace(/[:\-]/g, "").trim())) break;
      if (l.length >= 6 && l.length <= 160 && !l.startsWith("•")) {
        const tech = extractSkillsFromText(l);
        projects.push({ name: l.split("|")[0].split("—")[0].trim().slice(0, 60), description: l.slice(0, 140), tech });
      }
      if (projects.length >= 4) break;
    }
  }

  // Experience extraction
  const experience: ParsedResume["experience"] = [];
  const expIdx = lines.findIndex((l) => /^(experience|work experience|internships?)$/i.test(l.replace(/[:\-]/g, "").trim()));
  if (expIdx >= 0) {
    for (let i = expIdx + 1; i < Math.min(lines.length, expIdx + 14); i++) {
      const l = lines[i];
      if (/^(projects?|education|skills|certifications|achievements|awards)$/i.test(l.replace(/[:\-]/g, "").trim())) break;
      if (/\b(intern|engineer|developer|analyst|assistant|designer|researcher|volunteer|lead)\b/i.test(l)) {
        experience.push({
          role: l.slice(0, 80),
          highlights: lines[i + 1]?.startsWith("•") ? [lines[i + 1].slice(1).trim()] : [],
        });
      }
      if (experience.length >= 4) break;
    }
  }

  // Certifications
  const certifications: string[] = [];
  const certIdx = lines.findIndex((l) => /^(certifications?|certificates|licenses)$/i.test(l.replace(/[:\-]/g, "").trim()));
  if (certIdx >= 0) {
    for (let i = certIdx + 1; i < Math.min(lines.length, certIdx + 8); i++) {
      const l = lines[i];
      if (/^(projects?|education|skills|experience|awards)$/i.test(l.replace(/[:\-]/g, "").trim())) break;
      if (l.length > 3) certifications.push(l.replace(/^[•\-*]\s*/, "").slice(0, 80));
    }
  }

  return {
    full_name: fullName,
    email: emailMatch?.[0],
    phone: phoneMatch?.[0],
    summary: lines.slice(0, 3).join(" ").slice(0, 260),
    skills,
    education,
    projects,
    experience,
    certifications,
  };
}

export async function parseResumeStructured(
  rawText: string
): Promise<{ parsed: ParsedResume; mode: "gemini" | "regex" }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && rawText.trim().length > 40) {
    try {
      const prompt = `Extract structured JSON from this student resume. Return ONLY valid JSON with keys: full_name (string), email (string), phone (string), summary (string), skills (string[]), education ({school, degree, year}[]), projects ({name, description, tech}[]), experience ({role, company, duration, highlights}[]), certifications (string[]). Resume:\n\n${rawText.slice(0, 7000)}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
          }),
          signal: AbortSignal.timeout(12000),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text) as Partial<ParsedResume>;
          const mergedSkills = Array.from(
            new Set([...(parsed.skills ?? []), ...extractSkillsFromText(rawText)])
          );
          return {
            parsed: {
              full_name: parsed.full_name,
              email: parsed.email,
              phone: parsed.phone,
              summary: parsed.summary,
              skills: mergedSkills,
              education: Array.isArray(parsed.education) ? parsed.education : [],
              projects: Array.isArray(parsed.projects) ? parsed.projects : [],
              experience: Array.isArray(parsed.experience) ? parsed.experience : [],
              certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
            },
            mode: "gemini",
          };
        }
      }
    } catch {
      // Fall back to deterministic regex parser
    }
  }

  return { parsed: parseResumeWithRegex(rawText), mode: "regex" };
}

export function computeAtsResumeScore(
  rawText: string,
  parsed: ParsedResume
): { score: number; tips: string[] } {
  let score = 0;
  const tips: string[] = [];

  // Contact info
  if (parsed.email) score += 10;
  else tips.push("Add a professional email address at the top of your resume.");
  if (parsed.phone) score += 5;
  else tips.push("Include a reachable phone number or LinkedIn URL.");

  // Links (GitHub / LinkedIn / Portfolio)
  if (/\b(github\.com|linkedin\.com|portfolio|vercel\.app)\b/i.test(rawText)) {
    score += 10;
  } else {
    tips.push("Add links to your GitHub, LinkedIn, or portfolio so recruiters can verify your work.");
  }

  // Skills density
  if (parsed.skills.length >= 10) score += 25;
  else if (parsed.skills.length >= 6) {
    score += 18;
    tips.push("Add more role-specific technical skills (aim for 10+ relevant tools/languages).");
  } else {
    score += 8;
    tips.push("Your skills section looks thin — explicitly list languages, frameworks, and tools used in projects.");
  }

  // Projects & Experience
  if (parsed.projects.length >= 2) score += 18;
  else if (parsed.projects.length === 1) {
    score += 10;
    tips.push("Add at least 2–3 concrete projects with measurable outcomes and tech stack.");
  } else {
    tips.push("Include a dedicated Projects section detailing what you built and the impact.");
  }

  if (parsed.experience.length >= 1) score += 12;
  else tips.push("Include campus clubs, open-source contributions, or hackathon roles under Experience.");

  // Quantified impact numbers
  const metricMatches = rawText.match(/\b\d+(?:%|\+|x|ms|s|k|users|requests|downloads)\b/gi) ?? [];
  if (metricMatches.length >= 3) score += 12;
  else if (metricMatches.length >= 1) {
    score += 6;
    tips.push("Quantify more bullet points with metrics (e.g., 'Reduced API latency by 38%').");
  } else {
    tips.push("Use measurable numbers (%, users, latency, accuracy) to make impact stand out.");
  }

  // Education & Length
  if (parsed.education.length >= 1) score += 8;
  else tips.push("Clearly list your college, degree, branch, and expected graduation year.");

  const words = rawText.split(/\s+/).filter(Boolean).length;
  if (words < 140) tips.push("Your resume is very short — target 300–650 words for a strong 1-page student resume.");
  if (words > 1100) tips.push("Trim resume content closer to 1 concise page for internship recruiters.");

  return { score: Math.min(100, Math.max(15, score)), tips: tips.slice(0, 6) };
}
