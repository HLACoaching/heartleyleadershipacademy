"use client";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function HeartleyLeadershipAcademy() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-2">Heartley Leadership Academy</h1>
        <p className="text-lg text-gray-600">Coaching for Tomorrow's Leaders, One Podcast at a Time</p>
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

      <section className="mb-16">
        <h2 className="text-2xl font-semibold mb-4">🎨 Arts Hiring Assistant</h2>
        <p className="text-gray-700 mb-4">
          Leading an arts organization? Our AI-powered hiring assistant helps you find
          quality candidates — from crafting job descriptions to sourcing strategies
          and interview guides tailored to the arts sector.
        </p>
        <a
          href="/bot"
          className="inline-block bg-blue-600 text-white text-lg px-6 py-2 rounded hover:bg-blue-700"
        >
          Find Candidates →
        </a>
      </section>

      <footer className="text-center text-sm text-gray-500 border-t pt-6">
        &copy; {new Date().getFullYear()} Heartley Leadership Academy. All rights reserved.
      </footer>
    </div>
  );
}