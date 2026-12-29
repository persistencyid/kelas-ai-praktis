"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  MessageCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { buildWhatsAppUrl, CLASS_CONFIG } from "@/data/classConfig";
import { SESSIONS } from "@/data/curriculum";

export function CurriculumRoadmap() {
  const [expandedSession, setExpandedSession] = useState<number>(1);

  const waHref = buildWhatsAppUrl(
    `Halo ${CLASS_CONFIG.instructor.name}, saya sudah lihat kurikulum 120 menit Notulensi Agen AI. Mau tanya paket yang cocok untuk saya.`
  );

  return (
    <section
      id="kurikulum"
      className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2.5">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
            Kurikulum 1 Sesi Intensif
          </p>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Dari nol sampai punya dokumen notulensi siap kirim (120 menit)
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Dirancang padat dan langsung dipraktekkan bersama{" "}
            {CLASS_CONFIG.instructor.name}. Klik tiap tahap untuk melihat hasil
            yang Anda bawa pulang.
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

      {/* Rundown Ratio Strip */}
      <div className="mt-7 space-y-3">
        <div className="flex flex-wrap gap-2.5">
          <div className="rounded-xl border border-border bg-card px-4 py-2 text-xs sm:text-sm">
            <strong className="mr-1.5 font-mono text-base font-bold text-primary">
              70%
            </strong>
            <span className="text-muted-foreground">
              Demo &amp; Praktek Langsung
            </span>
          </div>
          <div className="rounded-xl border border-border bg-card px-4 py-2 text-xs sm:text-sm">
            <strong className="mr-1.5 font-mono text-base font-bold text-amber-600 dark:text-amber-400">
              20%
            </strong>
            <span className="text-muted-foreground">
              Konsep &amp; Privasi Data
            </span>
          </div>
          <div className="rounded-xl border border-border bg-card px-4 py-2 text-xs sm:text-sm">
            <strong className="mr-1.5 font-mono text-base font-bold text-sky-600 dark:text-sky-400">
              10%
            </strong>
            <span className="text-muted-foreground">Tanya Jawab Live</span>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="flex h-2.5 w-full overflow-hidden rounded-full border border-border"
        >
          <div className="w-[70%] bg-primary" />
          <div className="w-[20%] bg-brand-amber" />
          <div className="w-[10%] bg-sky-400" />
        </div>
      </div>

      {/* Stacked Interactive Accordion Rows */}
      <div className="mt-7 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {SESSIONS.map((session) => {
          const isOpen = expandedSession === session.number;
          return (
            <div key={session.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedSession(isOpen ? 0 : session.number)}
                className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors cursor-pointer sm:px-6 ${
                  isOpen ? "bg-muted/45" : "hover:bg-muted/30"
                }`}
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                  <Badge
                    variant={isOpen ? "default" : "secondary"}
                    className="w-fit font-mono text-xs tabular-nums"
                  >
                    {String(session.number).padStart(2, "0")}
                  </Badge>
                  <div>
                    <h3 className="font-heading text-base font-bold text-foreground">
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
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 text-xs leading-relaxed md:col-span-5">
                    <div>
                      <p className="font-bold text-foreground">
                        Latihan praktik Tahap {session.number}
                      </p>
                      <p className="mt-1.5 text-muted-foreground">
                        {session.practiceSummary}
                      </p>
                    </div>
                    <Link
                      href="/kelas"
                      className="mt-4 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                    >
                      Buka kuis dan lembar praktik tahap ini
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mid-Page CTA Bar */}
      <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-amber/35 bg-card px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-heading text-lg font-extrabold text-foreground sm:text-xl">
            Tiket Promo Mulai IDR 49K (Zoom + Ebook) atau IDR 29K (Ebook Saja)
          </h3>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {CLASS_CONFIG.startDateFull} | Live via Zoom 120 menit teori &amp;
            praktek | {CLASS_CONFIG.format}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <a
            href="#paket"
            className={buttonVariants({
              size: "sm",
              className:
                "h-10 rounded-xl bg-brand-cta px-4 text-xs font-bold text-white hover:bg-brand-cta-hover",
            })}
          >
            Lihat Paket
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className:
                "h-10 rounded-xl border-brand-wa/45 bg-brand-wa/10 px-4 text-xs font-bold text-emerald-700 hover:bg-brand-wa/20 dark:text-brand-wa gap-1.5",
            })}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Chat WA
          </a>
        </div>
      </div>
    </section>
  );
}
