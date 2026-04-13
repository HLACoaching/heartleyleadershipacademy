"use client";
import React, { useCallback, useState } from "react";
import { clsx } from "clsx";
import type { ResumeFile } from "@/types";

interface ResumeUploaderProps {
  onFileLoaded: (file: ResumeFile) => void;
  currentFile?: ResumeFile;
}

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "text/plain",
];

const ACCEPTED_EXTENSIONS = ".pdf,.doc,.docx,.txt";

export function ResumeUploader({ onFileLoaded, currentFile }: ResumeUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(
    (file: File) => {
      setError(null);

      if (!ACCEPTED_TYPES.includes(file.type) && !file.name.match(/\.(pdf|docx?|txt)$/i)) {
        setError("Please upload a PDF, Word document (.doc/.docx), or plain text file.");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be under 10 MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = (e.target?.result as string).split(",")[1];
        onFileLoaded({
          name: file.name,
          type: file.type || "application/octet-stream",
          content: base64,
          size: file.size,
        });
      };
      reader.readAsDataURL(file);
    },
    [onFileLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-2">
      <label
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        className={clsx(
          "flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
          dragging
            ? "border-blue-500 bg-blue-50"
            : currentFile
            ? "border-green-400 bg-green-50"
            : "border-gray-300 bg-gray-50 hover:bg-gray-100"
        )}
      >
        <input
          type="file"
          accept={ACCEPTED_EXTENSIONS}
          className="hidden"
          onChange={handleChange}
        />
        {currentFile ? (
          <div className="text-center px-4">
            <p className="text-sm font-medium text-green-700 truncate max-w-xs">
              {currentFile.name}
            </p>
            <p className="text-xs text-green-600 mt-1">
              {(currentFile.size / 1024).toFixed(0)} KB — click to replace
            </p>
          </div>
        ) : (
          <div className="text-center px-4">
            <svg
              className="mx-auto h-8 w-8 text-gray-400 mb-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-sm text-gray-600">
              <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500 mt-1">PDF, DOCX, DOC, or TXT — up to 10 MB</p>
          </div>
        )}
      </label>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
