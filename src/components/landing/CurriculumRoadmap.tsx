"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronDown, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SESSIONS } from "@/data/curriculum";

export function CurriculumRoadmap() {
  const [expandedSession, setExpandedSession] = useState<number>(1);

  return (
    <section id="kurikulum" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            Enam tahap materi dalam 1 sesi intensif (120 menit)
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Total durasi 120 menit teori singkat dan praktek langsung. Klik tiap
            tahap untuk melihat target dan latihan yang Anda bawa pulang.
          </p>
        </div>

        <Link
          href="/kelas"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "w-fit gap-1.5 rounded-xl font-semibold active:scale-[0.98]",
          })}
        >
          Lihat Portal Belajar
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Stacked Interactive Accordion Rows (distinct rhythm from cards & ledger) */}
      <div className="mt-9 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {SESSIONS.map((session) => {
          const isOpen = expandedSession === session.number;
          return (
            <div key={session.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setExpandedSession(isOpen ? 0 : session.number)
                }
                className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors cursor-pointer sm:px-6 ${
                  isOpen ? "bg-muted/45" : "hover:bg-muted/30"
                }`}
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                  <Badge
                    variant={isOpen ? "default" : "secondary"}
                    className="w-fit font-mono text-xs tabular-nums"
                  >
                    Tahap {session.number}
                  </Badge>
                  <div>
                    <h3 className="text-base font-bold text-foreground">
                      {session.title}
                    </h3>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      {session.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden items-center gap-1 font-mono text-xs text-muted-foreground sm:inline-flex">
                    <Clock className="h-3.5 w-3.5" />
                    {session.duration}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-muted-foreground transition-transform ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="grid gap-5 border-t border-border/70 bg-muted/20 px-5 py-5 sm:px-6 md:grid-cols-12">
                  <div className="space-y-2.5 md:col-span-7">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Yang Anda bawa pulang
                    </p>
                    <ul className="space-y-2">
                      {session.outcomes.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 text-xs leading-relaxed md:col-span-5">
                    <div>
                      <p className="font-bold text-foreground">
                        Latihan praktik Sesi {session.number}
                      </p>
                      <p className="mt-1.5 text-muted-foreground">
                        {session.practiceSummary}
                      </p>
                    </div>
                    <Link
                      href="/kelas"
                      className="mt-4 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                    >
                      Buka kuis dan lembar praktik sesi ini
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
