"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, GraduationCap, MessageCircle, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildWhatsAppUrl, CLASS_CONFIG } from "@/data/classConfig";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const STYLES = `
.cinematic-footer-wrapper {
  -webkit-font-smoothing: antialiased;
}

@keyframes footer-scroll-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

.animate-footer-scroll-marquee {
  animation: footer-scroll-marquee 42s linear infinite;
}

.marquee-paused {
  animation-play-state: paused !important;
}

.footer-giant-bg-text {
  font-size: clamp(4.5rem, 17vw, 15rem);
  line-height: 0.82;
  font-weight: 700;
  letter-spacing: -0.04em;
  color: rgba(255, 255, 255, 0.045);
}
`;

const MarqueeItem = () => (
  <div className="flex items-center gap-10 px-6">
    <span>Mulai {CLASS_CONFIG.startDate}</span>
    <span className="h-3 w-px bg-white/25" aria-hidden="true" />
    <span>{CLASS_CONFIG.format}</span>
    <span className="h-3 w-px bg-white/25" aria-hidden="true" />
    <span>1 Sesi 120 Menit Teori &amp; Praktek</span>
    <span className="h-3 w-px bg-white/25" aria-hidden="true" />
    <span>Jalur HP dan Laptop</span>
    <span className="h-3 w-px bg-white/25" aria-hidden="true" />
    <span>Bersama {CLASS_CONFIG.instructor.name}</span>
    <span className="h-3 w-px bg-white/25" aria-hidden="true" />
  </div>
);

interface CinematicFooterProps {
  mode?: "landing" | "portal";
}

export function CinematicFooter({ mode = "landing" }: CinematicFooterProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const giantTextRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const [marqueePaused, setMarqueePaused] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!wrapperRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        giantTextRef.current,
        { y: "6vh", opacity: 0 },
        {
          y: "0vh",
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 80%",
            end: "bottom bottom",
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        [headingRef.current, linksRef.current],
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 55%",
            end: "bottom bottom",
            scrub: 1,
          },
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const quickWaLink = buildWhatsAppUrl(
    `Halo ${CLASS_CONFIG.instructor.name}, saya ingin mendaftar ${CLASS_CONFIG.brandName} (Batch 1, mulai ${CLASS_CONFIG.startDate}, ${CLASS_CONFIG.format}). Boleh info detail jadwal dan pendaftarannya?`
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <div ref={wrapperRef} className="relative w-full print:hidden">
        <footer className="relative flex min-h-[70dvh] w-full flex-col justify-between overflow-hidden bg-[#081514] text-white cinematic-footer-wrapper">
          {/* Background Wordmark (no decorative grid lines) */}
          <div
            ref={giantTextRef}
            aria-hidden="true"
            className="footer-giant-bg-text pointer-events-none absolute -bottom-2 left-1/2 z-0 -translate-x-1/2 select-none whitespace-nowrap"
          >
            PERSISTENCYID
          </div>

          {/* Marquee Strip + WCAG Pause/Play Control */}
          <div className="relative z-20 mt-6 flex items-center border-y border-white/10 bg-white/[0.02]">
            <div className="flex-1 overflow-hidden py-3.5">
              <div
                className={cn(
                  "flex w-max animate-footer-scroll-marquee text-xs font-medium tracking-wider text-slate-300 uppercase",
                  marqueePaused && "marquee-paused"
                )}
              >
                <MarqueeItem />
                <MarqueeItem />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMarqueePaused((p) => !p)}
              aria-label={marqueePaused ? "Putar teks berjalan" : "Jeda teks berjalan"}
              className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
            >
              {marqueePaused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Main Center Content */}
          <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
            <p className="mb-3 text-xs font-semibold text-teal-300">
              {CLASS_CONFIG.brandName}, mulai {CLASS_CONFIG.startDate} ({CLASS_CONFIG.format})
            </p>

            <h2
              ref={headingRef}
              className="mb-4 text-3xl font-bold tracking-tight text-white sm:text-5xl"
            >
              Siap bekerja lebih rapi bersama AI?
            </h2>

            <p className="mb-8 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
              Mulai dari nol bersama {CLASS_CONFIG.instructor.name}. Satu sesi
              intensif 120 menit teori dan praktek lewat HP atau laptop, plus
              akses Grup WA Komunitas.
            </p>

            <div ref={linksRef} className="flex flex-col items-center gap-5 w-full">
              <div className="flex flex-wrap justify-center gap-3">
                <a
                  href={quickWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-cta px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-cta-hover active:scale-[0.98]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Tanya via WhatsApp
                </a>

                <Link
                  href={mode === "landing" ? "/kelas" : "/"}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-100 transition-colors hover:bg-white/10 active:scale-[0.98]"
                >
                  <GraduationCap className="h-4 w-4 text-teal-300" />
                  {mode === "landing" ? "Buka Portal Belajar" : "Kembali ke Katalog"}
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 border-t border-white/10 px-6 py-6 pr-20 text-xs text-slate-400 sm:pr-52 md:flex-row">
            <div>
              © 2027 {CLASS_CONFIG.brandName}, Mentor {CLASS_CONFIG.instructor.name}
            </div>
            <div>
              WhatsApp Pendaftaran: {CLASS_CONFIG.whatsappDisplay}
            </div>
            <button
              type="button"
              aria-label="Kembali ke atas"
              onClick={scrollToTop}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </div>
    </>
  );
}
