"use client";
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

// --- Types ---
type CandidateStage = {
  label: string;
  count: number;
  color: string;
};

type TimelinePhase = {
  phase: string;
  description: string;
  weeks: string;
  status: "completed" | "active" | "upcoming";
};

type Meeting = {
  id: number;
  title: string;
  date: string;
  time: string;
  type: "call" | "presentation" | "interview" | "debrief";
  attendees: string[];
  notes?: string;
};

// --- Mock Data (replace with API calls as backend is added) ---
const proposal = {
  clientName: "EMC Corporation",
  role: "Chief Operating Officer",
  startDate: "February 3, 2026",
  targetClose: "April 18, 2026",
  consultant: "James Heartley",
  consultantEmail: "james@heartleyleadership.com",
};

const candidateStages: CandidateStage[] = [
  { label: "Identified", count: 47, color: "bg-gray-400" },
  { label: "Under Review", count: 22, color: "bg-blue-400" },
  { label: "Phone Screened", count: 14, color: "bg-indigo-500" },
  { label: "Interviewed", count: 7, color: "bg-violet-600" },
  { label: "Shortlisted", count: 3, color: "bg-emerald-500" },
];

const timelinePhases: TimelinePhase[] = [
  {
    phase: "Position Kickoff & Brief",
    description: "Align on role requirements, culture fit criteria, and search strategy with the client team.",
    weeks: "Week 1 (Feb 3–7)",
    status: "completed",
  },
  {
    phase: "Research & Sourcing",
    description: "Map the market, identify target organizations, and build a candidate long list.",
    weeks: "Weeks 2–3 (Feb 10–21)",
    status: "completed",
  },
  {
    phase: "Outreach & Screening",
    description: "Engage candidates, conduct initial screens, and evaluate against position criteria.",
    weeks: "Weeks 3–5 (Feb 18 – Mar 6)",
    status: "active",
  },
  {
    phase: "Candidate Presentation",
    description: "Present shortlisted candidates with full profiles, assessments, and our recommendation.",
    weeks: "Weeks 6–7 (Mar 9–20)",
    status: "upcoming",
  },
  {
    phase: "Client Interviews",
    description: "Facilitate structured interviews between the client team and shortlisted finalists.",
    weeks: "Weeks 8–9 (Mar 23 – Apr 3)",
    status: "upcoming",
  },
  {
    phase: "Offer & Close",
    description: "Support offer structuring, negotiation, and candidate acceptance.",
    weeks: "Week 10 (Apr 7–18)",
    status: "upcoming",
  },
];

const meetings: Meeting[] = [
  {
    id: 1,
    title: "Search Progress Update",
    date: "Thursday, Feb 27, 2026",
    time: "10:00 AM – 10:45 AM ET",
    type: "call",
    attendees: ["James Heartley", "Sarah Chen (EMC)", "Mark Okafor (EMC)"],
    notes: "Weekly check-in on outreach activity and candidate pipeline.",
  },
  {
    id: 2,
    title: "Candidate Presentation – Shortlist of 3",
    date: "Tuesday, Mar 10, 2026",
    time: "2:00 PM – 3:30 PM ET",
    type: "presentation",
    attendees: ["James Heartley", "EMC Executive Team"],
    notes: "Full profiles, video introductions, and written assessments will be shared 48 hours prior.",
  },
  {
    id: 3,
    title: "First-Round Interviews (Panel)",
    date: "Wednesday, Mar 25, 2026",
    time: "9:00 AM – 12:00 PM ET",
    type: "interview",
    attendees: ["EMC Board Members", "All 3 Finalists (individual sessions)"],
    notes: "60-minute structured interview per candidate. Guide provided in advance.",
  },
  {
    id: 4,
    title: "Final Interview & Debrief",
    date: "Friday, Apr 3, 2026",
    time: "1:00 PM – 3:00 PM ET",
    type: "debrief",
    attendees: ["James Heartley", "EMC Executive Team"],
    notes: "Finalist selection, reference check status review, and offer strategy.",
  },
];

// --- Small helpers ---
const meetingTypeStyles: Record<Meeting["type"], string> = {
  call:         "bg-blue-100 text-blue-800",
  presentation: "bg-violet-100 text-violet-800",
  interview:    "bg-amber-100 text-amber-800",
  debrief:      "bg-emerald-100 text-emerald-800",
};

const meetingTypeLabel: Record<Meeting["type"], string> = {
  call:         "Progress Call",
  presentation: "Candidate Presentation",
  interview:    "Interview",
  debrief:      "Debrief",
};

const statusStyles: Record<TimelinePhase["status"], string> = {
  completed: "bg-emerald-500",
  active:    "bg-blue-500",
  upcoming:  "bg-gray-300",
};

const statusLabel: Record<TimelinePhase["status"], string> = {
  completed: "Completed",
  active:    "In Progress",
  upcoming:  "Upcoming",
};

// --- Page Component ---
export default function ClientPortal() {
  const [expandedMeeting, setExpandedMeeting] = useState<number | null>(null);
  const totalIdentified = candidateStages[0].count;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-0.5">Heartley Leadership Academy</p>
          <h1 className="text-xl font-bold text-gray-900">Client Search Portal</h1>
        </div>
        <div className="text-right text-sm text-gray-500">
          <p>{proposal.consultant}</p>
          <a href={`mailto:${proposal.consultantEmail}`} className="text-blue-600 hover:underline">
            {proposal.consultantEmail}
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-10">
        {/* Engagement Overview */}
        <section>
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{proposal.clientName}</h2>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{proposal.role}</p>
                </div>
                <div className="sm:text-right text-sm text-gray-500 space-y-1">
                  <p><span className="font-medium text-gray-700">Search Start:</span> {proposal.startDate}</p>
                  <p><span className="font-medium text-gray-700">Target Close:</span> {proposal.targetClose}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Candidate Pipeline */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Candidate Pipeline</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {candidateStages.map((stage) => (
              <Card key={stage.label}>
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${stage.color} mb-2`}>
                    {stage.count}
                  </div>
                  <p className="text-xs text-gray-600 font-medium">{stage.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pipeline bar */}
          <div className="mt-4 flex rounded-full overflow-hidden h-3">
            {candidateStages.map((stage, i) => (
              <div
                key={stage.label}
                title={`${stage.label}: ${stage.count}`}
                style={{ width: `${(stage.count / totalIdentified) * 100}%` }}
                className={`${stage.color} first:rounded-l-full last:rounded-r-full`}
              />
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-1 text-right">{totalIdentified} candidates identified to date</p>
        </section>

        {/* Search Timeline */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Timeline</h2>
          <div className="relative">
            {/* Vertical connector line */}
            <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-200" />

            <div className="space-y-4">
              {timelinePhases.map((phase, i) => (
                <div key={i} className="flex gap-4">
                  {/* Status dot */}
                  <div className="relative z-10 mt-1 flex-shrink-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${statusStyles[phase.status]}`}>
                      {phase.status === "completed" && (
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {phase.status === "active" && (
                        <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse" />
                      )}
                      {phase.status === "upcoming" && (
                        <div className="w-2.5 h-2.5 bg-white rounded-full opacity-50" />
                      )}
                    </div>
                  </div>

                  {/* Phase card */}
                  <Card>
                    <CardContent className="p-4 flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
                        <div>
                          <h3 className="font-semibold text-gray-900">{phase.phase}</h3>
                          <p className="text-sm text-gray-600 mt-0.5">{phase.description}</p>
                        </div>
                        <div className="flex-shrink-0 flex flex-col items-start sm:items-end gap-1">
                          <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full text-white ${statusStyles[phase.status]}`}>
                            {statusLabel[phase.status]}
                          </span>
                          <span className="text-xs text-gray-400">{phase.weeks}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Upcoming Meetings */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Meetings</h2>
          <div className="space-y-3">
            {meetings.map((meeting) => (
              <Card key={meeting.id}>
                <CardContent className="p-4">
                  <button
                    className="w-full text-left"
                    onClick={() => setExpandedMeeting(expandedMeeting === meeting.id ? null : meeting.id)}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${meetingTypeStyles[meeting.type]}`}>
                          {meetingTypeLabel[meeting.type]}
                        </span>
                        <h3 className="font-medium text-gray-900">{meeting.title}</h3>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span>{meeting.date}</span>
                        <span>{meeting.time}</span>
                        <svg
                          className={`w-4 h-4 text-gray-400 transition-transform ${expandedMeeting === meeting.id ? "rotate-180" : ""}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </button>

                  {expandedMeeting === meeting.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Attendees</p>
                        <ul className="text-sm text-gray-700 space-y-0.5">
                          {meeting.attendees.map((a, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                              {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {meeting.notes && (
                        <div>
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Notes</p>
                          <p className="text-sm text-gray-700">{meeting.notes}</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="text-center text-xs text-gray-400 border-t py-6 mt-10">
        &copy; {new Date().getFullYear()} Heartley Leadership Academy · Confidential Client Portal
      </footer>
    </div>
  );
}
