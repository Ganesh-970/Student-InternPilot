import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSessionContext } from "@/lib/auth";
import {
  computeProfileCompleteness,
  mutateDb,
  recomputeUserMatchesInDb,
} from "@/lib/db/local-store";
import { generateEmbedding } from "@/lib/matching/embeddings";
import { buildUserCorpus } from "@/lib/matching/engine";
import { computeAtsResumeScore, parseResumeStructured } from "@/lib/matching/resume-parser";
import type { ResumeRecord } from "@/lib/types";
import { APP_CONFIG } from "@/lib/config";

export async function POST(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const contentType = req.headers.get("content-type") ?? "";
    let fileName = "pasted_resume.txt";
    let rawText = "";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file") as File | null;
      const textOverride = form.get("raw_text") as string | null;

      if (textOverride && textOverride.trim().length > 20) {
        rawText = textOverride.trim();
        fileName = (form.get("file_name") as string) || "resume_text.txt";
      } else if (file) {
        fileName = file.name || "resume.pdf";
        const buf = Buffer.from(await file.arrayBuffer());
        const lower = fileName.toLowerCase();

        if (lower.endsWith(".pdf")) {
          const pdfParse = (await import("pdf-parse")).default;
          const result = await pdfParse(buf);
          rawText = result.text || "";
        } else if (lower.endsWith(".docx") || lower.endsWith(".doc")) {
          const mammoth = await import("mammoth");
          const result = await mammoth.extractRawText({ buffer: buf });
          rawText = result.value || "";
        } else {
          rawText = buf.toString("utf8");
        }
      }
    } else {
      const json = (await req.json()) as { raw_text?: string; file_name?: string };
      rawText = json.raw_text ?? "";
      fileName = json.file_name ?? "resume_text.txt";
    }

    if (!rawText || rawText.trim().length < 25) {
      return NextResponse.json(
        { error: "Could not extract enough text from this resume. Try uploading a text-based PDF, DOCX, or paste your resume text." },
        { status: 400 }
      );
    }

    const { parsed, mode } = await parseResumeStructured(rawText);
    const { score: atsScore, tips: atsTips } = computeAtsResumeScore(rawText, parsed);
    const corpus = buildUserCorpus(ctx.profile, {
      parsed_json: parsed,
      raw_text: rawText,
    } as ResumeRecord);
    const { vector } = await generateEmbedding(corpus);

    const saved = mutateDb((db) => {
      const existing = db.resumes.filter((r) => r.user_id === ctx.user.id);
      const nextVersion = existing.reduce((m, r) => Math.max(m, r.version), 0) + 1;
      for (const r of existing) r.is_active = false;

      const now = new Date().toISOString();
      const record: ResumeRecord = {
        id: `res_${crypto.randomUUID()}`,
        user_id: ctx.user.id,
        version: nextVersion,
        file_name: fileName,
        file_url: null,
        raw_text: rawText,
        parsed_json: parsed,
        embedding: vector,
        ats_score: atsScore,
        ats_tips: atsTips,
        parser_mode: mode,
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      db.resumes.push(record);

      // Merge newly parsed skills into profile without overwriting user selections
      const profile = db.profiles.find((p) => p.user_id === ctx.user.id);
      if (profile) {
        const mergedSkills = new Set(profile.skills.map((s) => s.trim()));
        for (const s of parsed.skills) mergedSkills.add(s);
        profile.skills = Array.from(mergedSkills);
        profile.profile_completeness = computeProfileCompleteness(profile, true);
        profile.updated_at = now;
      }

      const matches = recomputeUserMatchesInDb(db, ctx.user.id);
      const recCount = matches.filter(
        (m) => m.eligibility_passed && m.score_0_to_5 >= APP_CONFIG.MATCH_CUTOFF_SCORE
      ).length;

      db.notifications.unshift({
        id: `notif_${crypto.randomUUID()}`,
        user_id: ctx.user.id,
        title: `Resume v${nextVersion} analyzed — ${recCount} matching internships`,
        body: `ATS Score: ${atsScore}/100. Found ${parsed.skills.length} skills using ${mode === "gemini" ? "Gemini Flash" : "regex parser"}.`,
        type: "match",
        href: "/dashboard",
        read: false,
        created_at: now,
      });

      return { record, matchCount: recCount };
    });

    const { embedding: _e, ...publicRecord } = saved.record;
    return NextResponse.json({
      resume: publicRecord,
      recommendedCount: saved.matchCount,
    });
  } catch (err) {
    console.error("Resume upload error:", err);
    return NextResponse.json(
      { error: "Failed to parse resume file. Please try another PDF, DOCX, or paste text." },
      { status: 500 }
    );
  }
}
