import type { Internship, MatchRecord, Profile, ResumeRecord } from "./types";
import { getLearningResource } from "./config";

async function callGeminiText(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.5, maxOutputTokens: 700 },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
  } catch {
    return null;
  }
}

export async function generateCoverLetter(
  profile: Profile,
  resume: ResumeRecord | null,
  internship: Internship,
  companyName: string,
  match: MatchRecord | null
): Promise<{ content: string; mode: "gemini" | "template" }> {
  const matched = match?.matched_skills?.slice(0, 6).join(", ") || profile.skills.slice(0, 5).join(", ");
  const project = resume?.parsed_json?.projects?.[0];

  const prompt = `Write a concise, genuine, tailored internship cover letter (max 260 words, no placeholders like [Date]) for ${profile.full_name}, a ${profile.study_year} ${profile.degree} in ${profile.branch} at ${profile.college} (graduating ${profile.grad_year ?? "soon"}), applying to "${internship.title}" at ${companyName}.
Matching skills: ${matched}.
Top project: ${project ? `${project.name} - ${project.description}` : "hands-on coursework and software projects"}.
Job summary: ${internship.description_text.slice(0, 600)}.
Keep the tone confident, humble, and specific. Never fabricate experience.`;

  const aiText = await callGeminiText(prompt);
  if (aiText) {
    return { content: aiText, mode: "gemini" };
  }

  // Honest template fallback when GEMINI_API_KEY is not configured
  const projectSentence = project
    ? `Recently, I built ${project.name}${project.description ? ` (${project.description})` : ""}, which sharpened my practical problem-solving skills.`
    : `Through my coursework and personal projects in ${profile.domains.slice(0, 2).join(" and ") || "software engineering"}, I have focused on turning complex requirements into clean, reliable solutions.`;

  const content = `Dear ${companyName} University Recruiting Team,

I am excited to apply for the ${internship.title} role. As a ${profile.study_year || "motivated"} ${profile.degree || "student"} in ${profile.branch || "Computer Science"} at ${profile.college || "my university"}${profile.grad_year ? ` (expected graduation ${profile.grad_year})` : ""}, I have been building hands-on experience directly aligned with this internship's focus on ${internship.domain}.

Your posting highlights skills such as ${internship.skills_required.slice(0, 4).join(", ") || "engineering fundamentals"}. My strongest overlap with the role includes ${matched || "problem-solving and rapid learning"}. ${projectSentence}

I admire ${companyName}'s focus on high-impact engineering and would welcome the opportunity to contribute to your team during this ${internship.duration || "internship"} (${internship.work_mode} format). Thank you for your time and consideration — I have also saved the official posting to prepare thoroughly for next steps.

Warm regards,
${profile.full_name || "Applicant"}
${profile.email}`;

  return { content, mode: "template" };
}

export async function generateResumeSuggestions(
  profile: Profile,
  resume: ResumeRecord | null,
  internship: Internship,
  companyName: string,
  match: MatchRecord | null
): Promise<{
  tips: string[];
  courses: Array<{ skill: string; label: string; url: string; provider: string }>;
  mode: "gemini" | "template";
}> {
  const missing = match?.missing_skills?.slice(0, 6) ?? [];
  const courses = missing.map((skill) => ({
    skill,
    ...getLearningResource(skill),
  }));

  const prompt = `Give 5 concrete, high-impact bullet-point suggestions to tailor a student's resume for "${internship.title}" at ${companyName}.
Missing skills: ${missing.join(", ") || "none major"}.
Matched skills: ${match?.matched_skills?.join(", ") || "general"}.
Resume excerpt: ${(resume?.raw_text ?? "").slice(0, 1000)}.
Return strictly 5 plain lines starting with "- ".`;

  const aiText = await callGeminiText(prompt);
  if (aiText) {
    const parsedTips = aiText
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*•\d.]+\s*/, "").trim())
      .filter((l) => l.length > 15)
      .slice(0, 6);
    if (parsedTips.length >= 3) {
      return { tips: parsedTips, courses, mode: "gemini" };
    }
  }

  const tips: string[] = [];
  if (missing.length > 0) {
    tips.push(
      `If you have coursework or side-project exposure to ${missing.slice(0, 2).join(" or ")}, surface it explicitly in your Skills and Projects sections.`
    );
  }
  if (match?.matched_skills?.length) {
    tips.push(
      `Move your strongest overlapping keywords (${match.matched_skills.slice(0, 3).join(", ")}) to the top line of your Skills section for faster recruiter scanning.`
    );
  }
  tips.push(
    `Lead 2–3 project bullets with measurable impact (e.g., latency reduced, users served, test coverage, or accuracy gained) relevant to ${internship.domain}.`
  );
  tips.push(
    `Include a direct link to a live demo or GitHub repo that mirrors the stack used by ${companyName} (${internship.skills_required.slice(0, 3).join(", ") || "core stack"}).`
  );
  tips.push(
    `Keep your resume to one clean, ATS-friendly page with consistent dates, bold section headings, and no multi-column tables.`
  );

  return { tips, courses, mode: "template" };
}
