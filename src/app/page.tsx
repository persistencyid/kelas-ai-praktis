"use client";

import { useState } from "react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { BatchScheduleSection } from "@/components/landing/BatchScheduleSection";
import { ClassFaqSection } from "@/components/landing/ClassFaqSection";
import { ClassHero } from "@/components/landing/ClassHero";
import { CurriculumRoadmap } from "@/components/landing/CurriculumRoadmap";
import { PathFinderQuiz } from "@/components/landing/PathFinderQuiz";
import { ProblemSolutionBand } from "@/components/landing/ProblemSolutionBand";
import { PromptSimulator } from "@/components/landing/PromptSimulator";
import { RegistrationWizard } from "@/components/landing/RegistrationWizard";
import { CinematicFooter } from "@/components/ui/motion-footer";

export default function LandingPage() {
  const [recommendedPath, setRecommendedPath] = useState<"A" | "B" | null>(null);
  const [recommendedDevice, setRecommendedDevice] = useState<string>("");

  const handleApplyRecommendation = (path: "A" | "B", deviceLabel: string) => {
    setRecommendedPath(path);
    setRecommendedDevice(deviceLabel);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-background font-sans selection:bg-primary/20">
      <main className="relative z-10 min-h-screen w-full rounded-b-3xl border-b border-border bg-background shadow-2xl">
        <SiteHeader mode="landing" />
        <ClassHero />
        <ProblemSolutionBand />
        <PromptSimulator />
        <CurriculumRoadmap />
        <PathFinderQuiz onApplyRecommendation={handleApplyRecommendation} />
        <BatchScheduleSection />
        <RegistrationWizard
          recommendedPath={recommendedPath}
          recommendedDevice={recommendedDevice}
        />
        <ClassFaqSection />
      </main>

      <CinematicFooter mode="landing" />
    </div>
  );
}
