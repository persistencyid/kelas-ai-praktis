"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, GraduationCap, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { DownloadCenter } from "@/components/curriculum/DownloadCenter";
import { GraduationCertificate } from "@/components/curriculum/GraduationCertificate";
import { MiniGlossary } from "@/components/curriculum/MiniGlossary";
import {
  DEFAULT_PRACTICE_STATE,
  PRACTICE_STORAGE_KEY,
  PracticeWorkbench,
} from "@/components/curriculum/PracticeWorkbench";
import { PromptLibrary } from "@/components/curriculum/PromptLibrary";
import { SessionNavigator } from "@/components/curriculum/SessionNavigator";
import { FacilitatorPinDialog } from "@/components/shared/FacilitatorPinDialog";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { CinematicFooter } from "@/components/ui/motion-footer";
import { CLASS_CONFIG } from "@/data/classConfig";
import { GRADUATION_CRITERIA } from "@/data/curriculum";
import { useBrowserStorage } from "@/lib/storage";

const COMPLETED_KEY = "kelas-ai-praktis-completed-v2";
const QUIZ_SCORES_KEY = "kelas-ai-praktis-quiz-scores-v2";
const STEP_LOCK_KEY = "kelas-ai-praktis-step-lock-v2";
const FACILITATOR_SESSION_KEY = "kelas-ai-praktis-mentor-unlocked-v2";

const EMPTY_COMPLETED: number[] = [];
const EMPTY_QUIZ_SCORES: Record<number, number> = {};

export default function KelasPortalPage() {
  const [activeSession, setActiveSession] = useState<number>(1);
  const [practiceTab, setPracticeTab] = useState<string>("1");
  const [pinDialogOpen, setPinDialogOpen] = useState<boolean>(false);

  const [completedSessions, setCompletedSessions] = useBrowserStorage<number[]>(
    COMPLETED_KEY,
    EMPTY_COMPLETED
  );
  const [quizScores, setQuizScores] = useBrowserStorage<Record<number, number>>(
    QUIZ_SCORES_KEY,
    EMPTY_QUIZ_SCORES
  );
  const [stepLockEnabled, setStepLockEnabled] = useBrowserStorage<boolean>(
    STEP_LOCK_KEY,
    false
  );
  const [facilitatorMode, setFacilitatorMode, removeFacilitatorMode] =
    useBrowserStorage<boolean>(FACILITATOR_SESSION_KEY, false, "session");
  const [practiceState] = useBrowserStorage(
    PRACTICE_STORAGE_KEY,
    DEFAULT_PRACTICE_STATE
  );

  const handleToggleComplete = (sessionNumber: number) => {
    setCompletedSessions((prev) =>
      prev.includes(sessionNumber)
        ? prev.filter((n) => n !== sessionNumber)
        : [...prev, sessionNumber].sort((a, b) => a - b)
    );
  };

  const handleCompleteQuiz = (sessionNumber: number, score: number) => {
    setQuizScores((prev) => ({
      ...prev,
      [sessionNumber]: Math.max(prev[sessionNumber] ?? 0, score),
    }));

    if (score >= 4) {
      setCompletedSessions((prev) =>
        prev.includes(sessionNumber)
          ? prev
          : [...prev, sessionNumber].sort((a, b) => a - b)
      );
    }
  };

  const handleToggleStepLock = () => {
    setStepLockEnabled((prev) => !prev);
  };

  const handleUnlockFacilitator = () => {
    setFacilitatorMode(true);
  };

  const handleLockFacilitator = () => {
    removeFacilitatorMode();
  };

  const handleJumpToPractice = (sessionNumber: number) => {
    setPracticeTab(String(sessionNumber));
    const el = document.getElementById("praktik");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const passedQuizzesCount = Object.values(quizScores).filter(
    (score) => score >= 4
  ).length;
  const criteriaCompletedCount = practiceState.graduationCriteria.filter(
    Boolean
  ).length;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-background font-sans selection:bg-primary/20">
      <main className="relative z-10 min-h-screen w-full rounded-b-3xl border-b border-border bg-background shadow-2xl">
        <SiteHeader
          mode="portal"
          facilitatorMode={facilitatorMode}
          onOpenFacilitatorPin={() => setPinDialogOpen(true)}
          progressSummary={`${completedSessions.length}/6 Tahap, ${passedQuizzesCount}/6 Kuis`}
        />

        {/* Portal Hero Banner */}
        <section className="border-b border-border/80 bg-muted/35">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="gap-1.5 bg-primary text-primary-foreground">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Portal Belajar Peserta
                  </Badge>
                  <Badge variant="outline" className="gap-1.5 bg-card">
                    <Calendar className="h-3 w-3 text-primary" />
                    Mulai {CLASS_CONFIG.startDate}
                  </Badge>
                  <Badge variant="secondary" className="gap-1.5">
                    <Video className="h-3 w-3" />
                    {CLASS_CONFIG.format} ({CLASS_CONFIG.instructor.name})
                  </Badge>
                </div>

                <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
                  Ruang Belajar &amp; Praktek (120 Menit)
                </h1>

                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Ikuti materi per sesi, kerjakan kuis 5 soal, isi lembar praktik
                  yang tersimpan otomatis di perangkat Anda, dan unduh Sertifikat
                  Penyelesaian setelah tuntas.
                </p>
              </div>

              <Link
                href="/"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "w-fit gap-1.5 rounded-xl bg-card print:hidden",
                })}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Info Kelas
              </Link>
            </div>
          </div>
        </section>

        {/* Main Portal Sections */}
        <div className="mx-auto max-w-6xl space-y-20 px-4 py-12 pb-24 sm:px-6">
          <SessionNavigator
            activeSession={activeSession}
            onSelectSession={setActiveSession}
            completedSessions={completedSessions}
            onToggleComplete={handleToggleComplete}
            quizScores={quizScores}
            onCompleteQuiz={handleCompleteQuiz}
            stepLockEnabled={stepLockEnabled}
            onToggleStepLock={handleToggleStepLock}
            facilitatorMode={facilitatorMode}
            onJumpToPractice={handleJumpToPractice}
          />

          <PracticeWorkbench
            activeTab={practiceTab}
            onTabChange={setPracticeTab}
          />

          <GraduationCertificate
            participantName={practiceState.participantName}
            selectedPath={practiceState.selectedPath}
            completedSessionsCount={completedSessions.length}
            passedQuizzesCount={passedQuizzesCount}
            criteriaCompletedCount={criteriaCompletedCount}
            totalCriteriaCount={GRADUATION_CRITERIA.length}
          />

          <PromptLibrary />

          <MiniGlossary />

          <DownloadCenter
            facilitatorMode={facilitatorMode}
            onRequestFacilitatorPin={() => setPinDialogOpen(true)}
          />
        </div>
      </main>

      <CinematicFooter mode="portal" />

      <FacilitatorPinDialog
        open={pinDialogOpen}
        facilitatorMode={facilitatorMode}
        onClose={() => setPinDialogOpen(false)}
        onUnlock={handleUnlockFacilitator}
        onLock={handleLockFacilitator}
      />
    </div>
  );
}
