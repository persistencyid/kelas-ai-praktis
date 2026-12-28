"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  KeyRound,
  Lock,
  PlayCircle,
  Unlock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SessionQuiz } from "@/components/curriculum/SessionQuiz";
import { FACILITATOR_KEYS, SESSIONS } from "@/data/curriculum";

interface SessionNavigatorProps {
  activeSession: number;
  onSelectSession: (sessionNumber: number) => void;
  completedSessions: number[];
  onToggleComplete: (sessionNumber: number) => void;
  quizScores: Record<number, number>;
  onCompleteQuiz: (sessionNumber: number, score: number) => void;
  stepLockEnabled: boolean;
  onToggleStepLock: () => void;
  facilitatorMode: boolean;
  onJumpToPractice: (sessionNumber: number) => void;
}

export function SessionNavigator({
  activeSession,
  onSelectSession,
  completedSessions,
  onToggleComplete,
  quizScores,
  onCompleteQuiz,
  stepLockEnabled,
  onToggleStepLock,
  facilitatorMode,
  onJumpToPractice,
}: SessionNavigatorProps) {
  const [viewMode, setViewMode] = useState<"materi" | "kuis">("materi");
  const [showKey, setShowKey] = useState(false);

  const current =
    SESSIONS.find((s) => s.number === activeSession) ?? SESSIONS[0];
  const progressPercent = Math.round(
    (completedSessions.length / SESSIONS.length) * 100
  );
  const isCompleted = completedSessions.includes(current.number);
  const currentBestScore = quizScores[current.number] ?? null;

  const isSessionUnlocked = (sessionNumber: number) => {
    if (!stepLockEnabled || sessionNumber === 1) return true;
    return completedSessions.includes(sessionNumber - 1);
  };

  return (
    <section id="kurikulum" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Kurikulum 6 Tahap (120 Menit)
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih sesi di bawah, pelajari poin utamanya, lalu uji pemahaman
            lewat kuis 5 soal.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onToggleStepLock}
            className="gap-1.5 text-xs w-fit"
          >
            {stepLockEnabled ? (
              <>
                <Unlock className="h-3.5 w-3.5" />
                Mode Bertahap Aktif (Buka Semua Sesi)
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" />
                Semua Sesi Terbuka (Aktifkan Kunci Bertahap)
              </>
            )}
          </Button>

          <div className="w-full sm:w-56 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Progres Sesi</span>
              <span className="font-mono font-semibold text-foreground">
                {completedSessions.length}/{SESSIONS.length} ({progressPercent}%)
              </span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>
        </div>
      </div>

      {/* Session Selector Pills */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {SESSIONS.map((session) => {
          const active = session.number === activeSession;
          const done = completedSessions.includes(session.number);
          const unlocked = isSessionUnlocked(session.number);
          const best = quizScores[session.number];

          return (
            <button
              key={session.id}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                onSelectSession(session.number);
                setViewMode("materi");
              }}
              className={`group flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                !unlocked
                  ? "border-border/60 bg-muted/40 text-muted-foreground opacity-65 cursor-not-allowed"
                  : active
                  ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/15 cursor-pointer"
                  : "border-border bg-card hover:border-primary/40 hover:bg-muted/40 cursor-pointer"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                    active
                      ? "text-primary-foreground/85"
                      : "text-muted-foreground"
                  }`}
                >
                  Sesi {session.number}
                </span>
                {!unlocked ? (
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                ) : done ? (
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      active ? "text-primary-foreground" : "text-emerald-600"
                    }`}
                  />
                ) : null}
              </div>
              <span className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">
                {session.title}
              </span>
              {best !== undefined && (
                <span
                  className={`mt-1.5 font-mono text-[10px] ${
                    active
                      ? "text-primary-foreground/85"
                      : "text-muted-foreground"
                  }`}
                >
                  Kuis: {best}/5
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Session Detail Card */}
      <Card className="border-border shadow-sm">
        <CardHeader className="gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-mono">
                Sesi {current.number} dari 6
              </Badge>
              <Badge variant="outline">{current.duration}</Badge>
              {isCompleted && (
                <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                  Selesai
                </Badge>
              )}
              {currentBestScore !== null && (
                <Badge variant="outline" className="font-mono">
                  Skor Kuis: {currentBestScore}/5
                </Badge>
              )}
            </div>
            <CardTitle className="text-xl sm:text-2xl">
              {current.title}
            </CardTitle>
            <CardDescription className="text-sm">
              {current.subtitle}
            </CardDescription>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={isCompleted ? "secondary" : "outline"}
              size="sm"
              onClick={() => onToggleComplete(current.number)}
              className="gap-1.5"
            >
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
              {isCompleted ? "Sudah Selesai" : "Tandai Selesai"}
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={() => onJumpToPractice(current.number)}
              className="gap-1.5"
            >
              <PlayCircle className="h-4 w-4" />
              Praktik Sesi {current.number}
            </Button>
          </div>
        </CardHeader>

        {/* Sub-switcher: Materi vs Kuis Sesi */}
        <div className="flex items-center gap-2 border-b border-border/70 bg-muted/30 px-6 py-2.5">
          <Button
            type="button"
            size="sm"
            variant={viewMode === "materi" ? "default" : "ghost"}
            onClick={() => setViewMode("materi")}
            className="gap-1.5 text-xs"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Ringkasan Materi
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewMode === "kuis" ? "default" : "ghost"}
            onClick={() => setViewMode("kuis")}
            className="gap-1.5 text-xs"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Kuis Sesi {current.number} (5 Soal)
          </Button>
        </div>

        <CardContent className="pt-6">
          {viewMode === "kuis" ? (
            <SessionQuiz
              key={current.number}
              sessionNumber={current.number}
              bestScore={currentBestScore}
              onCompleteQuiz={onCompleteQuiz}
              onAdvanceNext={() => {
                if (current.number < SESSIONS.length) {
                  onSelectSession(current.number + 1);
                  setViewMode("materi");
                } else {
                  const el = document.getElementById("sertifikat");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }
              }}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Hasil yang Dibawa Pulang
                </h3>
                <ul className="space-y-2">
                  {current.outcomes.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="rounded-xl border border-primary/20 bg-secondary/60 p-3.5 text-sm">
                  <p className="font-semibold text-foreground">Tugas Praktik:</p>
                  <p className="mt-1 text-muted-foreground">
                    {current.practiceSummary}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Poin Materi Utama
                </h3>
                <div className="space-y-2.5">
                  {current.keyPoints.map((kp, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border/70 bg-background p-3.5"
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {kp.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {kp.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* PIN-Protected Facilitator Mode Panel */}
              {facilitatorMode && (
                <div className="md:col-span-2 rounded-xl border border-amber-500/35 bg-amber-500/5 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-amber-600" />
                      <span className="text-sm font-bold text-amber-900 dark:text-amber-300">
                        Catatan Mentor (Sesi {current.number})
                      </span>
                    </div>
                    {(current.number === 2 || current.number === 3) && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setShowKey((v) => !v)}
                      >
                        {showKey
                          ? "Sembunyikan Kunci Latihan"
                          : "Buka Kunci Latihan"}
                      </Button>
                    )}
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 text-xs leading-relaxed">
                    <div className="rounded-lg border border-border/60 bg-background p-3">
                      <p className="font-semibold text-foreground">
                        Naskah Pembuka:
                      </p>
                      <p className="mt-1 text-muted-foreground">
                        &ldquo;{current.facilitatorNotes.script}&rdquo;
                      </p>
                    </div>
                    <div className="rounded-lg border border-border/60 bg-background p-3">
                      <p className="font-semibold text-foreground">
                        Catatan Demo Live:
                      </p>
                      <p className="mt-1 text-muted-foreground">
                        {current.facilitatorNotes.demo}
                      </p>
                    </div>
                  </div>

                  {showKey && current.number === 2 && (
                    <div className="rounded-lg border border-amber-500/30 bg-background p-3.5 space-y-2 text-xs">
                      <p className="font-semibold">
                        Kunci Latihan Sesi 2 (Temuan pada hasil P3):
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                        {FACILITATOR_KEYS.sesi2Findings.map((item, i) => (
                          <li key={i}>
                            <strong className="text-foreground">
                              {item.issue}:
                            </strong>{" "}
                            {item.check}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {showKey && current.number === 3 && (
                    <div className="rounded-lg border border-amber-500/30 bg-background p-3.5 space-y-2 text-xs">
                      <p className="font-semibold">
                        Kunci Latihan Sesi 3 (&ldquo;Temukan yang Tidak Beres&rdquo;):
                      </p>
                      <ul className="list-disc pl-4 space-y-1.5 text-muted-foreground">
                        {FACILITATOR_KEYS.sesi3Findings.map((item, i) => (
                          <li key={i}>
                            <strong className="text-foreground">
                              {item.finding}
                            </strong>{" "}
                            (<em>Cara cek:</em> {item.howToSpot})
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
