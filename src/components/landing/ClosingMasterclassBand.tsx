"use client";

import { useEffect, useState } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, CLASS_CONFIG } from "@/data/classConfig";
import type { CourseItem } from "@/data/courses";

interface ClosingMasterclassBandProps {
  course: CourseItem;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
}

const TARGET_TIMESTAMP = new Date("2027-01-05T19:00:00+07:00").getTime();

function computeTimeLeft(): TimeLeft {
  const diff = TARGET_TIMESTAMP - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  }
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
    ended: false,
  };
}

export function ClosingMasterclassBand({
  course,
}: ClosingMasterclassBandProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(computeTimeLeft());
    const raf = window.requestAnimationFrame(update);
    const id = window.setInterval(update, 1000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  const waHref = buildWhatsAppUrl(
    `Halo ${CLASS_CONFIG.instructor.name}, saya mau amankan kursi kelas ${course.title} (${course.startDate}).`
  );

  const items = timeLeft
    ? [
        { label: "HARI", value: String(timeLeft.days).padStart(2, "0") },
        { label: "JAM", value: String(timeLeft.hours).padStart(2, "0") },
        { label: "MENIT", value: String(timeLeft.minutes).padStart(2, "0") },
        { label: "DETIK", value: String(timeLeft.seconds).padStart(2, "0") },
      ]
    : [
        { label: "HARI", value: "--" },
        { label: "JAM", value: "--" },
        { label: "MENIT", value: "--" },
        { label: "DETIK", value: "--" },
      ];

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 sm:pb-20">
      <div className="rounded-3xl border border-primary/40 bg-surface-ink px-6 py-12 text-center text-teal-50 shadow-xl [background-image:radial-gradient(640px_260px_at_50%_0%,rgba(20,184,166,0.22),transparent_70%)] sm:px-10">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-teal-300">
          {course.startDateFull} | {course.format} via Zoom
        </p>

        <h2 className="mx-auto mt-3 max-w-2xl font-heading text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
          Jangan biarkan rapat berikutnya kembali menyita jam kerja Anda.
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          1 sesi 120 menit teori dan praktek bersama{" "}
          {CLASS_CONFIG.instructor.name}. Mulai dari IDR 49K (Live Zoom + Ebook)
          atau IDR 29K (Ebook Saja).
        </p>

        {timeLeft?.ended ? (
          <div className="mt-7 mb-8">
            <span className="inline-flex rounded-full border border-teal-300/35 bg-teal-400/15 px-4 py-1.5 text-xs font-bold text-teal-200">
              Jadwal {course.name} sedang atau sudah berlangsung
            </span>
          </div>
        ) : (
          <div
            aria-label={`Hitung mundur menuju ${course.startDate}`}
            className="mx-auto mt-7 mb-8 grid max-w-sm grid-cols-4 gap-2.5 sm:gap-3"
          >
            {items.map((unit) => (
              <div
                key={unit.label}
                className="rounded-2xl border border-teal-200/20 bg-white/[0.05] px-2 py-3.5"
              >
                <div className="font-mono text-2xl font-extrabold tabular-nums text-white sm:text-3xl">
                  {unit.value}
                </div>
                <div className="mt-1 text-[10px] font-bold tracking-widest text-teal-300">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="#paket"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-cta px-6 text-sm font-bold text-white shadow-lg shadow-brand-cta/25 transition-colors hover:bg-brand-cta-hover active:scale-[0.98]"
          >
            Daftar Sekarang
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-wa px-6 text-sm font-bold text-emerald-950 transition-colors hover:bg-brand-wa-hover active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4" />
            Chat {CLASS_CONFIG.instructor.name} via WA
          </a>
        </div>

        <p className="mx-auto mt-8 max-w-2xl border-t border-white/15 pt-5 text-xs leading-relaxed text-slate-300 sm:text-sm">
          <strong className="text-white">P.S.</strong> Kalau tidak ada yang
          berubah, setiap selesai rapat Anda masih mengetik ulang catatan yang
          sama. Dalam 120 menit di kelas ini, Anda membawa pulang rumus prompt,
          alur cek fakta, dan Ebook siap pakai mulai IDR 29K.
        </p>
      </div>
    </section>
  );
}
