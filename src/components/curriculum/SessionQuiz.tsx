"use client";

import { useState } from "react";
import { ArrowRight, Award, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SESSION_QUIZZES } from "@/data/quizzes";

interface SessionQuizProps {
  sessionNumber: number;
  bestScore: number | null;
  onCompleteQuiz: (sessionNumber: number, score: number) => void;
  onAdvanceNext?: () => void;
}

export function SessionQuiz({
  sessionNumber,
  bestScore,
  onCompleteQuiz,
  onAdvanceNext,
}: SessionQuizProps) {
  const questions = SESSION_QUIZZES[sessionNumber] ?? [];
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    {}
  );
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = answeredCount === questions.length && questions.length > 0;

  const score = questions.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const passed = score >= 4;

  const handleSubmit = () => {
    if (!allAnswered) return;
    setSubmitted(true);
    onCompleteQuiz(sessionNumber, score);
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-4 py-3">
        <div>
          <p className="text-sm font-bold text-foreground">
            Kuis Pemahaman Sesi {sessionNumber} ({questions.length} Soal)
          </p>
          <p className="text-xs text-muted-foreground">
            Raih minimal <strong>4 dari 5 benar</strong> agar sesi ini ditandai
            selesai otomatis. Anda boleh mengulang kapan saja.
          </p>
        </div>
        {bestScore !== null && (
          <Badge
            className={
              bestScore >= 4
                ? "bg-emerald-600 text-white"
                : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
            }
          >
            Skor Terbaik: {bestScore}/{questions.length}
          </Badge>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const chosen = selectedAnswers[q.id];
          const isCorrect = chosen === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-xl border border-border bg-background p-4 space-y-3"
            >
              <p className="text-sm font-semibold leading-snug text-foreground">
                <span className="mr-2 font-mono text-primary tabular-nums">
                  {qIdx + 1}.
                </span>
                {q.question}
              </p>

              <div className="grid gap-2">
                {q.options.map((opt, oIdx) => {
                  const isSelected = chosen === oIdx;
                  const showCorrect = submitted && oIdx === q.correctIndex;
                  const showWrong =
                    submitted && isSelected && oIdx !== q.correctIndex;

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setSelectedAnswers((prev) => ({
                          ...prev,
                          [q.id]: oIdx,
                        }))
                      }
                      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-all ${
                        submitted
                          ? "cursor-default"
                          : "cursor-pointer active:scale-[0.99]"
                      } ${
                        showCorrect
                          ? "border-emerald-500 bg-emerald-500/10 text-foreground font-medium"
                          : showWrong
                          ? "border-rose-500 bg-rose-500/10 text-foreground"
                          : isSelected
                          ? "border-primary bg-primary/5 ring-1 ring-primary text-foreground font-medium"
                          : "border-border bg-card hover:bg-muted/50 text-foreground/90"
                      }`}
                    >
                      <span className="mt-0.5 font-mono text-[11px] font-bold text-muted-foreground">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      <span className="flex-1">{opt}</span>
                      {showCorrect && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {showWrong && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`rounded-lg border p-3 text-xs leading-relaxed ${
                    isCorrect
                      ? "border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-950 dark:text-emerald-200"
                      : "border-amber-500/30 bg-amber-500/[0.06] text-amber-950 dark:text-amber-200"
                  }`}
                >
                  <strong>{isCorrect ? "Tepat." : "Penjelasan:"}</strong>{" "}
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs tabular-nums text-muted-foreground">
            Terjawab: <strong>{answeredCount}</strong> dari {questions.length} soal
          </p>
          <Button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="gap-2 rounded-xl font-semibold active:scale-[0.98]"
          >
            Periksa Jawaban Kuis
          </Button>
        </div>
      ) : (
        <div
          className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            passed
              ? "border-emerald-500/40 bg-emerald-500/10"
              : "border-amber-500/40 bg-amber-500/10"
          }`}
        >
          <div className="flex items-start gap-3">
            <Award
              className={`mt-0.5 h-6 w-6 shrink-0 ${
                passed
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-amber-600 dark:text-amber-400"
              }`}
            />
            <div>
              <p className="text-sm font-bold text-foreground">
                Skor Anda: {score} / {questions.length}{" "}
                {passed ? "(Lulus Sesi)" : "(Belum Lulus, minimal 4/5)"}
              </p>
              <p className="text-xs text-muted-foreground">
                {passed
                  ? `Sesi ${sessionNumber} sudah otomatis ditandai selesai.`
                  : "Baca kembali penjelasan di atas lalu klik Ulangi Kuis untuk mencoba lagi."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRetry}
              className="gap-1.5 rounded-xl bg-background"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi Kuis
            </Button>
            {passed && onAdvanceNext && (
              <Button
                type="button"
                size="sm"
                onClick={onAdvanceNext}
                className="gap-1.5 rounded-xl font-semibold active:scale-[0.98]"
              >
                {sessionNumber < 6
                  ? `Lanjut Sesi ${sessionNumber + 1}`
                  : "Lihat Sertifikat"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
