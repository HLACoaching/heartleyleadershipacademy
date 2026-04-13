import { google } from "googleapis";
import { GoogleAuth, JWT, OAuth2Client } from "google-auth-library";
import type { BenchmarkCandidate, DriveFile, CandidateStage } from "@/types";
import { extractCandidateInfo } from "@/lib/anthropic";

// ─── Auth ────────────────────────────────────────────────────────────────────

function getAuthClient(): JWT | OAuth2Client {
  // Prefer service account if configured
  if (process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    const keyJson = Buffer.from(
      process.env.GOOGLE_SERVICE_ACCOUNT_KEY,
      "base64"
    ).toString("utf-8");
    const key = JSON.parse(keyJson);

    return new JWT({
      email: key.client_email,
      key: key.private_key,
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
    });
  }

  // Fall back to OAuth2
  if (
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN
  ) {
    const oauth2 = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    oauth2.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    });
    return oauth2;
  }

  throw new Error(
    "Google Drive credentials not configured. Set either GOOGLE_SERVICE_ACCOUNT_KEY or GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET + GOOGLE_REFRESH_TOKEN."
  );
}

export function isGoogleDriveConfigured(): boolean {
  return !!(
    process.env.GOOGLE_DRIVE_FOLDER_ID &&
    (process.env.GOOGLE_SERVICE_ACCOUNT_KEY ||
      (process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET &&
        process.env.GOOGLE_REFRESH_TOKEN))
  );
}

// ─── Drive Helpers ───────────────────────────────────────────────────────────

async function getDriveClient() {
  const auth = getAuthClient();
  return google.drive({ version: "v3", auth });
}

async function listFilesInFolder(
  folderId: string,
  mimeTypes?: string[]
): Promise<DriveFile[]> {
  const drive = await getDriveClient();

  const mimeQuery = mimeTypes
    ? mimeTypes.map((m) => `mimeType='${m}'`).join(" or ")
    : undefined;

  const q = [`'${folderId}' in parents`, "trashed=false", mimeQuery]
    .filter(Boolean)
    .join(" and ");

  const res = await drive.files.list({
    q,
    fields: "files(id, name, mimeType, modifiedTime, parents)",
    pageSize: 100,
  });

  return (res.data.files || []) as DriveFile[];
}

async function findSubfolder(
  parentId: string,
  name: string
): Promise<string | null> {
  const drive = await getDriveClient();
  const res = await drive.files.list({
    q: `'${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and name contains '${name}' and trashed=false`,
    fields: "files(id, name)",
    pageSize: 10,
  });
  const folders = res.data.files || [];
  return folders.length > 0 ? folders[0].id! : null;
}

async function downloadFileAsText(
  fileId: string,
  mimeType: string
): Promise<string> {
  const drive = await getDriveClient();

  // Google Docs → export as plain text
  if (mimeType === "application/vnd.google-apps.document") {
    const res = await drive.files.export(
      { fileId, mimeType: "text/plain" },
      { responseType: "text" }
    );
    return res.data as string;
  }

  // Google Sheets → export as CSV
  if (mimeType === "application/vnd.google-apps.spreadsheet") {
    const res = await drive.files.export(
      { fileId, mimeType: "text/csv" },
      { responseType: "text" }
    );
    return res.data as string;
  }

  // PDF / DOCX → download binary then parse
  const res = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "arraybuffer" }
  );
  const buffer = Buffer.from(res.data as ArrayBuffer);

  if (
    mimeType === "application/pdf" ||
    mimeType.includes("pdf")
  ) {
    const pdfParse = (await import("pdf-parse")).default;
    const parsed = await pdfParse(buffer);
    return parsed.text;
  }

  if (
    mimeType.includes("wordprocessingml") ||
    mimeType.includes("msword") ||
    mimeType.includes("docx")
  ) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  // Fallback: try to read as UTF-8 text
  return buffer.toString("utf-8");
}

// ─── Supported resume MIME types ─────────────────────────────────────────────

const RESUME_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "application/vnd.google-apps.document",
  "text/plain",
];

// ─── Fetch Benchmark Candidates ──────────────────────────────────────────────

export async function fetchBenchmarkCandidates(): Promise<BenchmarkCandidate[]> {
  const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID!;

  // Look for Semi-Final and Final Round sub-folders
  const stageFolderNames: { label: CandidateStage; keywords: string[] }[] = [
    { label: "Final Round", keywords: ["Final Round", "Final", "Finals"] },
    { label: "Semi-Final", keywords: ["Semi-Final", "Semi Final", "Semifinal", "Semi"] },
    { label: "Presented", keywords: ["Presented", "Present"] },
  ];

  const candidates: BenchmarkCandidate[] = [];

  for (const stage of stageFolderNames) {
    let folderId: string | null = null;

    // Try each keyword variant
    for (const keyword of stage.keywords) {
      folderId = await findSubfolder(rootFolderId, keyword);
      if (folderId) break;
    }

    // Also check root folder itself if no sub-folders found for "Presented"
    const targetFolderId = folderId ?? (stage.label === "Presented" ? rootFolderId : null);
    if (!targetFolderId) continue;

    const files = await listFilesInFolder(targetFolderId, RESUME_MIME_TYPES);

    for (const file of files) {
      try {
        const text = await downloadFileAsText(file.id!, file.mimeType!);
        if (!text || text.trim().length < 100) continue;

        const info = await extractCandidateInfo(text, file.name!, stage.label);

        candidates.push({
          id: file.id!,
          name: info.name,
          title: info.title,
          stage: stage.label,
          driveFileId: file.id!,
          driveFileName: file.name!,
          summary: info.summary,
          keyStrengths: info.keyStrengths,
          education: info.education,
          yearsOfExperience: info.yearsOfExperience,
          industries: info.industries,
          extractedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error(`Failed to process file ${file.name}:`, err);
      }
    }
  }

  // Sort: Final Round first, then Semi-Final, then Presented
  const stageOrder: CandidateStage[] = ["Final Round", "Semi-Final", "Presented"];
  candidates.sort(
    (a, b) => stageOrder.indexOf(a.stage) - stageOrder.indexOf(b.stage)
  );

  return candidates;
}

// ─── Parse an uploaded resume buffer ─────────────────────────────────────────

export async function parseLocalResume(
  base64Content: string,
  mimeType: string
): Promise<string> {
  const buffer = Buffer.from(base64Content, "base64");

  if (mimeType === "application/pdf" || mimeType.includes("pdf")) {
    const pdfParse = (await import("pdf-parse")).default;
    const parsed = await pdfParse(buffer);
    return parsed.text;
  }

  if (
    mimeType.includes("wordprocessingml") ||
    mimeType.includes("msword") ||
    mimeType.includes("docx")
  ) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  // Plain text
  return buffer.toString("utf-8");
}
