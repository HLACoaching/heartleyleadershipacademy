import Anthropic from "@anthropic-ai/sdk";
import type {
  SearchCriteria,
  BenchmarkCandidate,
  EvaluationResult,
  EvaluationCategory,
  CandidatePresentation,
  PresentationSlide,
} from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = "claude-sonnet-4-6";

// ─── System Prompt (cached) ──────────────────────────────────────────────────

const VETTING_SYSTEM_PROMPT = `You are an expert executive search consultant and talent evaluator for Heartley Leadership Academy, a premier executive search and leadership development firm. Your role is to rigorously evaluate candidates for leadership and executive positions.

You have deep expertise in:
- Assessing executive leadership competencies (strategic thinking, change management, P&L responsibility, stakeholder influence)
- Evaluating career trajectory and progression patterns
- Identifying cultural fit indicators and leadership style alignment
- Benchmarking candidates against industry standards and past successful placements
- Crafting compelling candidate narratives for client presentations

When evaluating candidates, you use the following scoring rubric:

**Scoring Categories (each scored 0–100):**
1. Leadership Experience (weight: 25%) — depth and breadth of leadership roles, team size, scope of responsibility, P&L management
2. Industry & Functional Relevance (weight: 25%) — direct industry experience, functional expertise match to the search
3. Career Trajectory (weight: 20%) — progression pace, promotions, scope expansion, consistency
4. Educational Background (weight: 10%) — degree relevance, institution caliber, continuing education
5. Key Competencies Match (weight: 15%) — alignment to the specific must-have competencies in the search brief
6. Cultural & Values Fit (weight: 5%) — evidence of values alignment, leadership style, interpersonal approach

**Tier Thresholds:**
- Strong Fit: 80–100
- Good Fit: 65–79
- Potential Fit: 50–64
- Not Recommended: below 50

Always be direct, specific, and evidence-based. Reference actual elements from the resume. Avoid vague praise — cite specific accomplishments, companies, and quantifiable results when present.`;

// ─── Resume Evaluation ───────────────────────────────────────────────────────

export async function evaluateResume(
  resumeText: string,
  criteria: SearchCriteria,
  benchmarks: BenchmarkCandidate[]
): Promise<EvaluationResult> {
  const benchmarkContext =
    benchmarks.length > 0
      ? `\n\n## Benchmark Candidates (Past Semi-Final/Final Round)\nThese candidates previously advanced to semi-final or final rounds for similar searches. Use them as calibration benchmarks:\n\n${benchmarks
          .map(
            (b, i) =>
              `### Benchmark ${i + 1}: ${b.name} (${b.stage})\n- Title: ${b.title}\n- Industries: ${b.industries?.join(", ") || "N/A"}\n- Education: ${b.education || "N/A"}\n- Experience: ${b.yearsOfExperience ? `${b.yearsOfExperience} years` : "N/A"}\n- Key Strengths: ${b.keyStrengths?.join(", ") || "N/A"}\n- Summary: ${b.summary || "N/A"}`
          )
          .join("\n\n")}`
      : "";

  const userMessage = `## Search Brief

**Position:** ${criteria.jobTitle}
**Client:** ${criteria.clientName}
**Industry:** ${criteria.industry}
${criteria.location ? `**Location:** ${criteria.location}` : ""}
${criteria.yearsOfExperience ? `**Experience Required:** ${criteria.yearsOfExperience}` : ""}
${criteria.educationRequirements ? `**Education:** ${criteria.educationRequirements}` : ""}

**Key Competencies Required:**
${criteria.keyCompetencies.map((c) => `- ${c}`).join("\n")}

**Must-Haves:**
${criteria.mustHaves.map((m) => `- ${m}`).join("\n")}

**Nice-to-Haves:**
${criteria.niceToHaves.map((n) => `- ${n}`).join("\n")}

${criteria.additionalContext ? `**Additional Context:** ${criteria.additionalContext}` : ""}
${benchmarkContext}

---

## Candidate Resume

${resumeText}

---

## Instructions

Evaluate this candidate against the search brief${benchmarks.length > 0 ? " and the benchmark candidates above" : ""}. Return your evaluation as a valid JSON object matching this exact schema:

\`\`\`json
{
  "candidateName": "string",
  "overallScore": number (0-100 weighted composite),
  "tier": "Strong Fit" | "Good Fit" | "Potential Fit" | "Not Recommended",
  "recommendation": "string (2-3 sentences, direct and specific)",
  "executiveSummary": "string (3-4 sentences suitable for a client presentation)",
  "categories": [
    {
      "name": "string",
      "score": number (0-100),
      "maxScore": 100,
      "weight": number (percentage),
      "notes": "string (specific evidence from resume)",
      "strengths": ["string"],
      "gaps": ["string"]
    }
  ],
  "topStrengths": ["string (3-5 items, specific and evidence-based)"],
  "keyGaps": ["string (1-4 items, specific)"],
  "benchmarkComparison": "string (how this candidate compares to semi-final/final benchmarks)",
  "interviewQuestions": ["string (4-6 targeted questions to probe gaps or verify strengths)"],
  "presentationReady": boolean
}
\`\`\`

Categories must be exactly:
1. Leadership Experience (weight: 25)
2. Industry & Functional Relevance (weight: 25)
3. Career Trajectory (weight: 20)
4. Educational Background (weight: 10)
5. Key Competencies Match (weight: 15)
6. Cultural & Values Fit (weight: 5)

Calculate overallScore as: sum of (category.score * category.weight / 100).
Set presentationReady to true if overall score >= 65.
Return ONLY the JSON object, no markdown fences or explanation.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: [
      {
        type: "text",
        text: VETTING_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: userMessage }],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Strip any accidental markdown fences
  const jsonText = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const evaluation = JSON.parse(jsonText) as EvaluationResult;
  evaluation.evaluatedAt = new Date().toISOString();
  return evaluation;
}

// ─── Extract Candidate Info from Document ────────────────────────────────────

export async function extractCandidateInfo(
  documentText: string,
  fileName: string,
  stage: string
): Promise<{
  name: string;
  title: string;
  summary: string;
  keyStrengths: string[];
  education: string;
  yearsOfExperience: number;
  industries: string[];
}> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: [
      {
        type: "text",
        text: VETTING_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [
      {
        role: "user",
        content: `Extract structured information from this candidate document (file: "${fileName}", stage: ${stage}).

Document:
${documentText.slice(0, 8000)}

Return ONLY a JSON object:
{
  "name": "string",
  "title": "string (most recent or current title)",
  "summary": "string (2-3 sentence career summary)",
  "keyStrengths": ["string (3-5 items)"],
  "education": "string (highest degree + institution)",
  "yearsOfExperience": number,
  "industries": ["string"]
}`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "{}";
  const clean = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(clean);
}

// ─── Presentation Generation ─────────────────────────────────────────────────

export async function generatePresentation(
  evaluation: EvaluationResult,
  criteria: SearchCriteria,
  preparedBy: string
): Promise<CandidatePresentation> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: [
      {
        type: "text",
        text: VETTING_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [
      {
        role: "user",
        content: `Generate a professional client presentation for this candidate evaluation.

## Search Details
- Position: ${criteria.jobTitle}
- Client: ${criteria.clientName}
- Industry: ${criteria.industry}

## Evaluation Summary
- Candidate: ${evaluation.candidateName}
- Overall Score: ${evaluation.overallScore}/100
- Tier: ${evaluation.tier}
- Executive Summary: ${evaluation.executiveSummary}
- Top Strengths: ${evaluation.topStrengths.join("; ")}
- Key Gaps: ${evaluation.keyGaps.join("; ")}
- Benchmark Comparison: ${evaluation.benchmarkComparison}
- Recommendation: ${evaluation.recommendation}

## Category Scores
${evaluation.categories.map((c) => `- ${c.name}: ${c.score}/100 (${c.weight}% weight)\n  Notes: ${c.notes}\n  Strengths: ${c.strengths.join("; ")}\n  Gaps: ${c.gaps.join("; ")}`).join("\n")}

## Suggested Interview Questions
${evaluation.interviewQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}

Generate a presentation with these exact slides. Return ONLY a JSON object:
{
  "clientName": "${criteria.clientName}",
  "searchTitle": "${criteria.jobTitle}",
  "preparedBy": "${preparedBy}",
  "preparedAt": "${new Date().toISOString()}",
  "candidate": {
    "name": "${evaluation.candidateName}",
    "currentTitle": "string",
    "overallScore": ${evaluation.overallScore},
    "tier": "${evaluation.tier}"
  },
  "slides": [
    {
      "title": "string",
      "type": "cover",
      "content": {
        "subtitle": "string",
        "date": "string",
        "preparedBy": "string"
      }
    },
    {
      "title": "Executive Summary",
      "type": "summary",
      "content": {
        "summaryText": "string",
        "overallScore": number,
        "tier": "string",
        "recommendation": "string",
        "keyHighlights": ["string (3-4 items)"]
      }
    },
    {
      "title": "Candidate Profile",
      "type": "profile",
      "content": {
        "name": "string",
        "currentTitle": "string",
        "careerHighlights": ["string (4-5 bullet points)"],
        "education": "string",
        "industries": ["string"]
      }
    },
    {
      "title": "Evaluation Scorecard",
      "type": "scorecard",
      "content": {
        "categories": [{"name": "string", "score": number, "weight": number, "highlight": "string"}],
        "overallScore": number
      }
    },
    {
      "title": "Strengths & Considerations",
      "type": "comparison",
      "content": {
        "strengths": ["string (top 4-5, specific and evidence-based)"],
        "considerations": ["string (1-3 gaps/watch items)"],
        "benchmarkNote": "string"
      }
    },
    {
      "title": "Recommendation & Next Steps",
      "type": "recommendation",
      "content": {
        "recommendation": "string",
        "tier": "string",
        "suggestedNextStep": "string",
        "interviewFocusAreas": ["string (3-4 items)"]
      }
    },
    {
      "title": "Suggested Interview Questions",
      "type": "questions",
      "content": {
        "questions": ["string (4-6 targeted questions)"],
        "interviewGuidance": "string"
      }
    }
  ]
}`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "{}";
  const clean = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(clean) as CandidatePresentation;
}
