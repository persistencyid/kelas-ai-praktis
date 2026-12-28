"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  KeyRound,
  Lock,
  Menu,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { BrandMark } from "@/components/shared/BrandMark";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

interface SiteHeaderProps {
  mode: "catalog" | "landing" | "portal";
  facilitatorMode?: boolean;
  onOpenFacilitatorPin?: () => void;
  progressSummary?: string;
}

const CATALOG_LINKS = [
  { href: "#katalog", label: "Daftar Kelas" },
];

const LANDING_LINKS = [
  { href: "#simulasi", label: "Simulasi" },
  { href: "#kurikulum", label: "Kurikulum" },
  { href: "#paket", label: "Paket & Biaya" },
  { href: "#jadwal", label: "Jadwal" },
  { href: "#faq", label: "FAQ" },
];

const PORTAL_LINKS = [
  { href: "#kurikulum", label: "6 Tahap" },
  { href: "#praktik", label: "Praktik" },
  { href: "#sertifikat", label: "Sertifikat" },
  { href: "#prompt", label: "Prompt" },
  { href: "#kamus", label: "Kamus" },
  { href: "#unduhan", label: "Unduhan" },
];

export function SiteHeader({
  mode,
  facilitatorMode = false,
  onOpenFacilitatorPin,
  progressSummary,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navLinks =
    mode === "catalog"
      ? CATALOG_LINKS
      : mode === "landing"
      ? LANDING_LINKS
      : PORTAL_LINKS;

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border/80 bg-background/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="rounded-lg focus-visible:outline-ring">
          <BrandMark />
        </Link>

        {/* Single-line Desktop Nav */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted-foreground"
        >
          {mode !== "catalog" && (
            <Link
              href="/"
              className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Katalog
            </Link>
          )}
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {mode === "catalog" ? (
            <>
              <span className="hidden sm:inline-flex">
                <Link
                  href="/kelas"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "gap-1.5 rounded-xl bg-card text-xs",
                  })}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  Portal Belajar
                </Link>
              </span>
              <a
                href="#katalog"
                className={buttonVariants({
                  size: "sm",
                  className:
                    "gap-1.5 rounded-xl bg-brand-cta text-xs font-semibold text-white hover:bg-brand-cta-hover active:scale-[0.98]",
                })}
              >
                Pilih Kelas
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </>
          ) : mode === "landing" ? (
            <>
              <span className="hidden sm:inline-flex">
                <Link
                  href="/kelas"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "gap-1.5 rounded-xl bg-card text-xs",
                  })}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  Portal Belajar
                </Link>
              </span>
              <a
                href="#daftar"
                className={buttonVariants({
                  size: "sm",
                  className:
                    "gap-1.5 rounded-xl bg-brand-cta text-xs font-semibold text-white hover:bg-brand-cta-hover active:scale-[0.98]",
                })}
              >
                Daftar Sekarang
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </>
          ) : (
            <>
              {progressSummary && (
                <span className="hidden md:inline-flex items-center rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-foreground">
                  {progressSummary}
                </span>
              )}
              <span className="hidden sm:inline-flex">
                <Link
                  href="/"
                  className={buttonVariants({
                    variant: "ghost",
                    size: "sm",
                    className: "text-xs",
                  })}
                >
                  Katalog Kelas
                </Link>
              </span>
              {onOpenFacilitatorPin && (
                <Button
                  size="sm"
                  variant={facilitatorMode ? "default" : "outline"}
                  onClick={onOpenFacilitatorPin}
                  className="gap-1.5 rounded-xl text-xs active:scale-[0.98]"
                >
                  {facilitatorMode ? (
                    <>
                      <KeyRound className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Mode Mentor: Aktif</span>
                      <span className="sm:hidden">Mentor</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Mode Mentor</span>
                      <span className="sm:hidden">PIN</span>
                    </>
                  )}
                </Button>
              )}
            </>
          )}

          {/* Mobile Hamburger */}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="border-b border-border bg-background px-4 py-3 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1">
            {mode !== "catalog" && (
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-foreground/85 hover:bg-muted"
              >
                Semua Kelas (Katalog)
              </Link>
            )}
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-foreground/85 hover:bg-muted"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 border-t border-border pt-3">
              {mode === "portal" ? (
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "w-full rounded-xl",
                  })}
                >
                  Kembali ke Katalog Kelas
                </Link>
              ) : (
                <Link
                  href="/kelas"
                  onClick={() => setMobileOpen(false)}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "w-full gap-1.5 rounded-xl",
                  })}
                >
                  <GraduationCap className="h-4 w-4" />
                  Buka Portal Belajar
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
