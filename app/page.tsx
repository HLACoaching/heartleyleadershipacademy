"use client";
import React from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function HeartleyLeadershipAcademy() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-2">Heartley Leadership Academy</h1>
        <p className="text-lg text-gray-600">Coaching for Tomorrow's Leaders, One Podcast at a Time</p>
        <div className="mt-4">
          <Link
            href="/vetting"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-800 text-white text-sm font-medium rounded-lg hover:bg-blue-900 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Resume Vetting Bot
          </Link>
        </div>
      </header>

      <section className="mb-16">
        <h2 className="text-2xl font-semibold mb-4">🎙️ Podcast Coaching Hub</h2>
        <p className="text-gray-700 mb-6">
          At Heartley Leadership Academy, we deliver transformative coaching through
          curated podcast episodes. Whether you're a young professional or transitioning into leadership,
          our audio content provides practical strategies, reflection prompts, and real-world tools
          to help you grow.
        </p>
        <a href="/subscribe" className="inline-block bg-blue-600 text-white text-lg px-6 py-2 rounded hover:bg-blue-700">
          Subscribe for $10/month
        </a>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-semibold mb-4">🔥 Featured Coaching Tracks</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Starting Strong",
              desc: "Tips for navigating your first 90 days in a new role."
            },
            {
              title: "Difficult Conversations",
              desc: "Learn how to manage conflict with grace and confidence."
            },
            {
              title: "EQ at Work",
              desc: "Build emotional intelligence to lead effectively."
            }
          ].map((track, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <h3 className="text-xl font-medium mb-2">{track.title}</h3>
                <p className="text-gray-600">{track.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-semibold mb-4">📩 Join Our Leadership List</h2>
        <p className="text-gray-700 mb-4">
          Be the first to know when new coaching episodes drop. Sign up to receive
          leadership tips and resources straight to your inbox.
        </p>
        <div className="flex gap-4 max-w-md">
          <Input placeholder="Enter your email" className="flex-1" />
          <Button className="text-white">Sign Up</Button>
        </div>
      </section>

      <footer className="text-center text-sm text-gray-500 border-t pt-6">
        &copy; {new Date().getFullYear()} Heartley Leadership Academy. All rights reserved.
      </footer>
    </div>
  );
}