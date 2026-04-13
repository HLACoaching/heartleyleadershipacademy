"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SearchCriteria } from "@/types";

interface SearchCriteriaFormProps {
  value: SearchCriteria;
  onChange: (criteria: SearchCriteria) => void;
}

function TagInput({
  tags,
  onChangeTags,
  placeholder,
}: {
  tags: string[];
  onChangeTags: (tags: string[]) => void;
  placeholder?: string;
}) {
  const [inputValue, setInputValue] = useState("");

  const addTag = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChangeTags([...tags, trimmed]);
    }
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      onChangeTags(tags.slice(0, -1));
    }
  };

  const removeTag = (index: number) => {
    onChangeTags(tags.filter((_, i) => i !== index));
  };

  return (
    <div className="border border-gray-300 rounded-md p-2 flex flex-wrap gap-1 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
      {tags.map((tag, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full"
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(i)}
            className="text-blue-600 hover:text-blue-900 focus:outline-none"
          >
            &times;
          </button>
        </span>
      ))}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={addTag}
        placeholder={tags.length === 0 ? placeholder : ""}
        className="flex-1 min-w-[120px] text-sm outline-none bg-transparent py-0.5"
      />
    </div>
  );
}

export function SearchCriteriaForm({ value, onChange }: SearchCriteriaFormProps) {
  const set = <K extends keyof SearchCriteria>(key: K, val: SearchCriteria[K]) =>
    onChange({ ...value, [key]: val });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Position / Job Title <span className="text-red-500">*</span>
          </label>
          <Input
            value={value.jobTitle}
            onChange={(e) => set("jobTitle", e.target.value)}
            placeholder="e.g. Chief Operating Officer"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Client Name <span className="text-red-500">*</span>
          </label>
          <Input
            value={value.clientName}
            onChange={(e) => set("clientName", e.target.value)}
            placeholder="e.g. Acme Corporation"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Industry
          </label>
          <Input
            value={value.industry}
            onChange={(e) => set("industry", e.target.value)}
            placeholder="e.g. Healthcare, Technology, Finance"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <Input
            value={value.location ?? ""}
            onChange={(e) => set("location", e.target.value)}
            placeholder="e.g. New York, NY (or Remote)"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Years of Experience Required
          </label>
          <Input
            value={value.yearsOfExperience ?? ""}
            onChange={(e) => set("yearsOfExperience", e.target.value)}
            placeholder="e.g. 10+ years in senior leadership"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Education Requirements
          </label>
          <Input
            value={value.educationRequirements ?? ""}
            onChange={(e) => set("educationRequirements", e.target.value)}
            placeholder="e.g. MBA preferred"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Key Competencies Required
          <span className="text-xs font-normal text-gray-500 ml-1">(press Enter to add)</span>
        </label>
        <TagInput
          tags={value.keyCompetencies}
          onChangeTags={(tags) => set("keyCompetencies", tags)}
          placeholder="e.g. Change Management, P&L Responsibility"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Must-Haves
          <span className="text-xs font-normal text-gray-500 ml-1">(press Enter to add)</span>
        </label>
        <TagInput
          tags={value.mustHaves}
          onChangeTags={(tags) => set("mustHaves", tags)}
          placeholder="e.g. Fortune 500 experience"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nice-to-Haves
          <span className="text-xs font-normal text-gray-500 ml-1">(press Enter to add)</span>
        </label>
        <TagInput
          tags={value.niceToHaves}
          onChangeTags={(tags) => set("niceToHaves", tags)}
          placeholder="e.g. International experience"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Additional Context
        </label>
        <Textarea
          value={value.additionalContext ?? ""}
          onChange={(e) => set("additionalContext", e.target.value)}
          placeholder="Any other details about the search, company culture, reporting structure, etc."
          rows={3}
        />
      </div>
    </div>
  );
}
