"use client";

import { Fragment, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Copy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SIMULATOR_SCENARIOS } from "@/data/simulator";
import { copyToClipboard } from "@/lib/download";

function HighlightedText({
  text,
  snippet,
  variant,
}: {
  text: string;
  snippet: string | null;
  variant: "risk" | "safe";
}) {
  if (!snippet || !text.includes(snippet)) {
    return <>{text}</>;
  }
  const parts = text.split(snippet);
  const markClass =
    variant === "risk"
      ? "rounded bg-rose-500/25 px-1 py-0.5 font-semibold text-rose-900 dark:text-rose-100 ring-1 ring-rose-500/40"
      : "rounded bg-emerald-500/25 px-1 py-0.5 font-semibold text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500/40";

  return (
    <>
      {parts.map((part, idx) => (
        <Fragment key={idx}>
          {part}
          {idx < parts.length - 1 && <mark className={markClass}>{snippet}</mark>}
        </Fragment>
      ))}
    </>
  );
}

export function PromptSimulator() {
  const [scenarioId, setScenarioId] = useState(SIMULATOR_SCENARIOS[0].id);
  const [mode, setMode] = useState<"basic" | "structured">("structured");
  const [selectedNoteIdx, setSelectedNoteIdx] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const scenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === scenarioId) ??
    SIMULATOR_SCENARIOS[0];

  const isStructured = mode === "structured";
  const activePrompt = isStructured
    ? scenario.structuredPrompt
    : scenario.basicPrompt;
  const activeOutput = isStructured
    ? scenario.structuredOutput
    : scenario.basicOutput;
  const activeAnnotations = isStructured
    ? scenario.structuredAnnotations
    : scenario.basicAnnotations;

  const activeAnnotation =
    activeAnnotations[selectedNoteIdx] ?? activeAnnotations[0] ?? null;

  const handleCopyPrompt = async () => {
    const ok = await copyToClipboard(activePrompt);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section
      id="simulasi"
      className="border-y border-border/80 bg-muted/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              Lihat bedanya perintah asal dengan Rumus 5 Baris
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Pilih skenario kerja di kanan, geser pembandingnya, lalu klik poin
              bedah hasil untuk menyorot bagian teks yang terpengaruh.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {SIMULATOR_SCENARIOS.map((item) => (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={item.id === scenario.id ? "default" : "outline"}
                onClick={() => {
                  setScenarioId(item.id);
                  setSelectedNoteIdx(0);
                }}
                className="rounded-xl px-4 text-xs font-semibold active:scale-[0.98]"
              >
                {item.tabLabel}
              </Button>
            ))}
          </div>
        </div>

        {/* Interactive Console Container */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card shadow-md">
          <div className="flex flex-col gap-3 border-b border-border bg-muted/35 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Skenario latihan
              </p>
              <p className="text-sm font-bold text-foreground">
                {scenario.contextTitle}
              </p>
            </div>

            <div className="inline-flex w-fit rounded-xl border border-border bg-background p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("basic");
                  setSelectedNoteIdx(0);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  !isStructured
                    ? "bg-rose-600 text-white shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Prompt Biasa
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("structured");
                  setSelectedNoteIdx(0);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isStructured
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Rumus 5 Baris
              </button>
            </div>
          </div>

          <div className="grid divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Prompt Side */}
            <div className="flex flex-col justify-between bg-[#0c111d] p-5 text-slate-100 sm:p-6 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    className={
                      isStructured
                        ? "bg-blue-600 text-white"
                        : "bg-rose-600 text-white"
                    }
                  >
                    {isStructured ? "4/4 Baris Wajib Terisi" : "Perintah 1 Kalimat"}
                  </Badge>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleCopyPrompt}
                    className="h-8 gap-1.5 rounded-lg border-white/15 bg-white/5 text-xs text-slate-100 hover:bg-white/15 hover:text-white active:scale-[0.98]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Salin Prompt
                      </>
                    )}
                  </Button>
                </div>

                <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.04] p-4 font-mono text-xs leading-relaxed text-slate-200">
                  {activePrompt}
                </pre>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Klik <strong className="text-slate-200">Salin Prompt</strong> lalu
                coba langsung di ChatGPT, Claude, atau Gemini milik Anda.
              </p>
            </div>

            {/* Output & Click-to-Inspect Side */}
            <div className="space-y-5 p-5 sm:p-6 lg:col-span-7">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Simulasi keluaran AI
                  </p>
                  <span
                    className={`text-xs font-semibold ${
                      isStructured
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-700 dark:text-rose-400"
                    }`}
                  >
                    {isStructured
                      ? "Struktur rapi dan penanda verifikasi"
                      : "Perhatian: ada celah kualitas"}
                  </span>
                </div>
                <pre
                  className={`whitespace-pre-wrap rounded-xl border p-4 font-sans text-xs sm:text-sm leading-relaxed ${
                    isStructured
                      ? "border-emerald-500/30 bg-emerald-500/[0.04] text-foreground"
                      : "border-rose-500/30 bg-rose-500/[0.04] text-foreground"
                  }`}
                >
                  <HighlightedText
                    text={activeOutput}
                    snippet={activeAnnotation?.highlightSnippet ?? null}
                    variant={activeAnnotation?.type ?? "safe"}
                  />
                </pre>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-muted-foreground">
                  Bedah hasil (klik kartu untuk menyorot bagian teks di atas)
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {activeAnnotations.map((note, idx) => {
                    const isFocused = idx === selectedNoteIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedNoteIdx(idx)}
                        className={`rounded-xl border p-3 text-left text-xs transition-all cursor-pointer active:scale-[0.99] ${
                          note.type === "safe"
                            ? isFocused
                              ? "border-emerald-500 bg-emerald-500/12 ring-1 ring-emerald-500/40"
                              : "border-emerald-500/25 bg-emerald-500/[0.04] hover:border-emerald-500/50"
                            : isFocused
                            ? "border-rose-500 bg-rose-500/12 ring-1 ring-rose-500/40"
                            : "border-rose-500/25 bg-rose-500/[0.04] hover:border-rose-500/50"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold">
                          {note.type === "safe" ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                          )}
                          <span className="text-foreground">{note.label}</span>
                        </div>
                        <p className="mt-1 leading-relaxed text-muted-foreground">
                          {note.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
