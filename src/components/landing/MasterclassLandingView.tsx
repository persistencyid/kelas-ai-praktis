"use client";

import type { ReactNode } from "react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { BatchScheduleSection } from "@/components/landing/BatchScheduleSection";
import { ClassFaqSection } from "@/components/landing/ClassFaqSection";
import { ClassHero } from "@/components/landing/ClassHero";
import { ClosingMasterclassBand } from "@/components/landing/ClosingMasterclassBand";
import { CurriculumRoadmap } from "@/components/landing/CurriculumRoadmap";
import { PathFinderQuiz } from "@/components/landing/PathFinderQuiz";
import { ProblemSolutionBand } from "@/components/landing/ProblemSolutionBand";
import { PromptSimulator } from "@/components/landing/PromptSimulator";
import { RegistrationWizard } from "@/components/landing/RegistrationWizard";
import { CinematicFooter } from "@/components/ui/motion-footer";
import type { CourseItem } from "@/data/courses";

interface MasterclassLandingViewProps {
  course: CourseItem;
  selectedPackageId: string;
  onSelectPackage: (pkgId: string) => void;
  recommendedPath: "A" | "B" | null;
  recommendedDevice: string;
  onApplyRecommendation: (path: "A" | "B", deviceLabel: string) => void;
  showCatalogLink?: boolean;
  otherCoursesSlot?: ReactNode;
}

export function MasterclassLandingView({
  course,
  selectedPackageId,
  onSelectPackage,
  recommendedPath,
  recommendedDevice,
  onApplyRecommendation,
  showCatalogLink = false,
  otherCoursesSlot,
}: MasterclassLandingViewProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-background font-sans selection:bg-primary/20">
      <main className="relative z-10 min-h-screen w-full rounded-b-3xl border-b border-border bg-background shadow-2xl">
        <SiteHeader mode="landing" showCatalogLink={showCatalogLink} />
        <ClassHero course={course} />
        <ProblemSolutionBand />
        <PromptSimulator />
        <CurriculumRoadmap />
        <PathFinderQuiz onApplyRecommendation={onApplyRecommendation} />
        <BatchScheduleSection
          course={course}
          selectedPackageId={selectedPackageId}
          onSelectPackage={onSelectPackage}
        />
        <RegistrationWizard
          course={course}
          selectedPackageId={selectedPackageId}
          onSelectPackage={onSelectPackage}
          recommendedPath={recommendedPath}
          recommendedDevice={recommendedDevice}
        />
        <ClassFaqSection />
        <ClosingMasterclassBand course={course} />
        {otherCoursesSlot}
      </main>
      <CinematicFooter mode="landing" />
    </div>
  );
}
