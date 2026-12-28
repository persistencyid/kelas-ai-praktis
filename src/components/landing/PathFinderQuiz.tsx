"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Laptop, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PATH_FINDER_QUESTIONS } from "@/data/simulator";

interface PathFinderQuizProps {
  onApplyRecommendation: (path: "A" | "B", deviceLabel: string) => void;
}

export function PathFinderQuiz({ onApplyRecommendation }: PathFinderQuizProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === PATH_FINDER_QUESTIONS.length;

  const totalScoreB = PATH_FINDER_QUESTIONS.reduce((sum, q) => {
    const selected = q.options.find((opt) => opt.value === answers[q.id]);
    return sum + (selected?.scoreB ?? 0);
  }, 0);

  const recommendedPath: "A" | "B" = totalScoreB >= 4 ? "B" : "A";
  const selectedDeviceOption = PATH_FINDER_QUESTIONS[0].options.find(
    (opt) => opt.value === answers.device
  );

  const handleUseForRegistration = () => {
    onApplyRecommendation(
      recommendedPath,
      selectedDeviceOption?.label ?? "HP / Laptop"
    );
    const el = document.getElementById("daftar");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="cek-jalur"
      className="border-y border-border/80 bg-muted/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            Cek jalur belajar yang paling pas untuk perangkat Anda
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Jawab tiga pertanyaan singkat ini dalam 30 detik. Hasilnya langsung
            mengisi pilihan jalur di formulir pendaftaran.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {PATH_FINDER_QUESTIONS.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-border bg-card p-5 space-y-3"
              >
                <p className="text-sm font-bold text-foreground">
                  <span className="mr-2 font-mono text-primary tabular-nums">
                    {qIdx + 1}.
                  </span>
                  {q.question}
                </p>
                <div className="grid gap-2">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))
                        }
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer active:scale-[0.99] ${
                          selected
                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                            : "border-border bg-background hover:bg-muted/50"
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-foreground sm:text-sm">
                            {opt.label}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {opt.hint}
                          </p>
                        </div>
                        {selected && (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">Hasil Rekomendasi</Badge>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {answeredCount}/{PATH_FINDER_QUESTIONS.length} terjawab
                </span>
              </div>

              {!allAnswered ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/40 p-6 text-center space-y-2">
                  <p className="text-sm font-semibold text-foreground">
                    Pilih jawaban di sebelah kiri
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Kami bantu tentukan apakah Anda cukup fokus di{" "}
                    <strong>Jalur A (HP atau Browser)</strong> atau sekalian
                    mencoba <strong>Jalur B (Laptop dan AI Agent)</strong>.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                      {recommendedPath === "A" ? (
                        <Smartphone className="h-6 w-6" />
                      ) : (
                        <Laptop className="h-6 w-6" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-primary">
                        Rekomendasi untuk Anda
                      </p>
                      <h3 className="text-lg font-bold text-foreground">
                        {recommendedPath === "A"
                          ? "Jalur A (Chatbot HP / Browser)"
                          : "Jalur A + B (Laptop dan AI Agent)"}
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {recommendedPath === "A"
                      ? "Anda bisa mengikuti seluruh materi 120 menit sampai selesai dan mengunduh sertifikat cukup dari HP atau browser, tanpa memasang aplikasi berat."
                      : "Selain menguasai Jalur A sebagai fondasi wajib, perangkat dan target Anda cocok untuk melanjut ke Jalur B di Sesi 4: memakai AI Agent dan berkas SOP (Skill) langsung di laptop."}
                  </p>

                  <ul className="space-y-2 text-xs text-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Bisa dikerjakan memakai akun chatbot gratis</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Tetap bergabung di Grup WA Komunitas bersama Kang Aris</span>
                    </li>
                  </ul>

                  <Button
                    type="button"
                    size="lg"
                    onClick={handleUseForRegistration}
                    className="w-full h-11 rounded-xl gap-2 font-semibold active:scale-[0.98]"
                  >
                    Gunakan Rekomendasi Ini untuk Daftar
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
