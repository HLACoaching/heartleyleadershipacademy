// ─── Candidate & Resume Types ──────────────────────────────────────────────

export type CandidateStage = "Presented" | "Semi-Final" | "Final Round" | "Placed";

export interface BenchmarkCandidate {
  id: string;
  name: string;
  title: string;
  stage: CandidateStage;
  driveFileId?: string;
  driveFileName?: string;
  summary?: string;
  keyStrengths?: string[];
  education?: string;
  yearsOfExperience?: number;
  industries?: string[];
  extractedAt: string;
}

export interface ResumeFile {
  name: string;
  type: string;
  content: string; // base64 encoded
  size: number;
}

// ─── Search Criteria ────────────────────────────────────────────────────────

export interface SearchCriteria {
  jobTitle: string;
  clientName: string;
  industry: string;
  location?: string;
  yearsOfExperience?: string;
  educationRequirements?: string;
  keyCompetencies: string[];
  mustHaves: string[];
  niceToHaves: string[];
  additionalContext?: string;
}

// ─── Evaluation Types ───────────────────────────────────────────────────────

export interface EvaluationCategory {
  name: string;
  score: number;       // 0–100
  maxScore: number;    // always 100 for normalised display
  weight: number;      // percentage weight of this category
  notes: string;
  strengths: string[];
  gaps: string[];
}

export interface EvaluationResult {
  candidateName: string;
  overallScore: number;        // 0–100 weighted composite
  tier: "Strong Fit" | "Good Fit" | "Potential Fit" | "Not Recommended";
  recommendation: string;      // 2-3 sentence recommendation
  executiveSummary: string;    // concise narrative for client
  categories: EvaluationCategory[];
  topStrengths: string[];
  keyGaps: string[];
  benchmarkComparison: string; // how they compare to semi-final/final benchmarks
  interviewQuestions: string[]; // suggested questions based on gaps
  presentationReady: boolean;
  evaluatedAt: string;
}

// ─── Presentation Types ─────────────────────────────────────────────────────

export interface PresentationSlide {
  title: string;
  type: "cover" | "summary" | "profile" | "scorecard" | "comparison" | "recommendation" | "questions";
  content: Record<string, unknown>;
}

export interface CandidatePresentation {
  clientName: string;
  searchTitle: string;
  preparedBy: string;
  preparedAt: string;
  candidate: {
    name: string;
    currentTitle: string;
    overallScore: number;
    tier: string;
  };
  slides: PresentationSlide[];
}

// ─── API Request/Response Types ─────────────────────────────────────────────

export interface EvaluateRequest {
  resume: ResumeFile;
  criteria: SearchCriteria;
  useBenchmarks: boolean;
}

export interface EvaluateResponse {
  success: boolean;
  evaluation?: EvaluationResult;
  error?: string;
}

export interface BenchmarksResponse {
  success: boolean;
  candidates?: BenchmarkCandidate[];
  totalFound?: number;
  error?: string;
  configured: boolean; // whether Google Drive is configured
}

export interface PresentationRequest {
  evaluation: EvaluationResult;
  criteria: SearchCriteria;
  preparedBy?: string;
}

export interface PresentationResponse {
  success: boolean;
  presentation?: CandidatePresentation;
  error?: string;
}

// ─── Google Drive Types ─────────────────────────────────────────────────────

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  parents?: string[];
}

export interface DriveFolder {
  id: string;
  name: string;
  files: DriveFile[];
}
