"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Users, Video } from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { apiUrl } from "@/lib/api";
import { CLASS_CONFIG } from "@/data/classConfig";
import {
  CourseItem,
  DEFAULT_COURSES,
  getStartingPriceInfo,
} from "@/data/courses";

export default function CatalogHomePage() {
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [selectedPkgId, setSelectedPkgId] = useState<string>("zoom-ebook");
  const [filter, setFilter] = useState<"all" | "open" | "coming_soon">("all");

  useEffect(() => {
    let active = true;
    async function loadCourses() {
      try {
        const res = await fetch(apiUrl("/courses"), { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          ok?: boolean;
          courses?: CourseItem[];
        };
        if (!active || !data.ok || !Array.isArray(data.courses) || data.courses.length === 0) {
          return;
        }
        setCourses(data.courses);
        const feat =
          data.courses.find((c) => c.isFeatured) ?? data.courses[0];
        const activePkgs = feat.packages.filter((p) => p.isActive);
        if (activePkgs.length > 0) {
          const rec = activePkgs.find((p) => p.isRecommended) ?? activePkgs[0];
          setSelectedPkgId(rec.id);
        }
      } catch {
        // keep DEFAULT_COURSES on network failure
      }
    }
    loadCourses();
    const onRefresh = () => loadCourses();
    window.addEventListener("kelas-ai-batch-updated", onRefresh);
    return () => {
      active = false;
      window.removeEventListener("kelas-ai-batch-updated", onRefresh);
    };
  }, []);

  const featured =
    courses.find((c) => c.isFeatured) ??
    courses.find((c) => c.status === "open") ??
    courses[0];

  const activePackages = featured.packages.filter((p) => p.isActive);
  const selectedPkg =
    activePackages.find((p) => p.id === selectedPkgId) ?? activePackages[0];

  const seatRemaining = featured.seatRemaining ?? featured.seatTotal;

  const listCourses = courses.filter((course) => {
    if (filter === "open") return course.status === "open";
    if (filter === "coming_soon") return course.status === "coming_soon";
    // On "all", keep upcoming & non-featured classes in the ledger so nothing duplicates the hero pass unnecessarily
    return course.id !== featured.id;
  });

  const openCount = courses.filter((c) => c.status === "open").length;
  const soonCount = courses.filter((c) => c.status === "coming_soon").length;

  const bookingHref = selectedPkg
    ? `/program/?slug=${encodeURIComponent(featured.slug)}&pkg=${encodeURIComponent(selectedPkg.id)}#daftar`
    : `/program/?slug=${encodeURIComponent(featured.slug)}#daftar`;

  const ctaLabel = selectedPkg
    ? `Pesan ${selectedPkg.name.replace("Kelas Live ", "").replace("Download ", "")} (${selectedPkg.promoPrice})`
    : "Lihat Detail & Daftar";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background text-foreground font-sans">
      <SiteHeader mode="catalog" />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Booking Pass Hero (Alternatif #6) */}
        <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:leading-[1.06]">
              Pilih kelas AI yang langsung bisa dipakai.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
              Mulai dari kelas aktif{" "}
              <strong className="font-semibold text-foreground">
                {featured.title}
              </strong>{" "}
              bersama {CLASS_CONFIG.instructor.name}, atau masuk daftar tunggu
              kelas lainnya.
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <strong className="font-semibold text-foreground">
                  {featured.startDate}
                </strong>
              </span>
              <span className="inline-flex items-center gap-2">
                <Video className="h-4 w-4 text-primary" />
                {featured.format}
              </span>
              <span className="inline-flex items-center gap-2 font-mono text-[13px] tabular-nums">
                <Users className="h-4 w-4 text-primary" />
                <strong className="font-semibold text-foreground">
                  {seatRemaining}/{featured.seatTotal}
                </strong>{" "}
                kursi Zoom
              </span>
            </div>
          </div>

          {/* Interactive Booking Pass Ticket (single surface, zero nested cards) */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg shadow-foreground/[0.04]">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
                <Link
                  href={`/program/?slug=${encodeURIComponent(featured.slug)}`}
                  className="font-heading text-base font-bold text-foreground hover:text-primary transition-colors"
                >
                  {featured.title}
                </Link>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-primary whitespace-nowrap">
                  <span
                    className={`h-2 w-2 rounded-full bg-primary ${
                      featured.status === "open" ? "booking-live-dot" : ""
                    }`}
                  />
                  {featured.status === "open"
                    ? `${featured.name} Dibuka`
                    : featured.status === "coming_soon"
                    ? "Segera Hadir"
                    : "Ditutup"}
                </span>
              </div>

              {activePackages.length > 0 ? (
                <div>
                  {activePackages.map((pkg) => {
                    const isSelected = selectedPkg?.id === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPkgId(pkg.id)}
                        className={`flex w-full items-center justify-between gap-4 border-b border-border px-5 py-5 text-left transition-colors cursor-pointer sm:px-6 ${
                          isSelected
                            ? "bg-secondary/75"
                            : "bg-transparent hover:bg-secondary/35"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className={`mt-1 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 ${
                              isSelected
                                ? "border-primary"
                                : "border-muted-foreground/60"
                            }`}
                          >
                            {isSelected && (
                              <span className="h-2 w-2 rounded-full bg-primary" />
                            )}
                          </span>
                          <div>
                            <div className="text-sm font-bold text-foreground sm:text-[15px]">
                              {pkg.name}
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                              {pkg.description}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right font-mono tabular-nums">
                          {pkg.originalPrice && (
                            <span className="block text-xs text-muted-foreground line-through">
                              {pkg.originalPrice}
                            </span>
                          )}
                          <span className="block text-xl font-bold tracking-tight text-foreground sm:text-[22px]">
                            {pkg.promoPrice}
                          </span>
                          {pkg.promoNote && (
                            <span className="block text-[11px] font-semibold text-primary">
                              {pkg.promoNote}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="border-b border-border px-5 py-5 text-sm text-muted-foreground sm:px-6">
                  {featured.subtitle}
                </div>
              )}

              <div className="space-y-3 px-5 py-5 sm:px-6">
                <Link
                  href={bookingHref}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-cta px-5 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover active:scale-[0.99] whitespace-nowrap"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <div className="text-center">
                  <Link
                    href={`/program/?slug=${encodeURIComponent(featured.slug)}`}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Lihat penjelasan &amp; silabus lengkap
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Clean Horizontal Course Ledger */}
        <section id="katalog" className="border-t border-border pb-16 pt-10 sm:pb-20">
          <div className="flex flex-col gap-4 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {filter === "all"
                ? "Kelas lainnya di persistencyID"
                : filter === "open"
                ? "Kelas yang sedang dibuka"
                : "Kelas segera hadir"}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: `Semua (${courses.length})` },
                { id: "open", label: `Dibuka (${openCount})` },
                { id: "coming_soon", label: `Segera Hadir (${soonCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setFilter(tab.id as "all" | "open" | "coming_soon")
                  }
                  className={`min-h-9 rounded-full border px-4 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    filter === tab.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {listCourses.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Belum ada kelas pada filter ini.
              </div>
            ) : (
              listCourses.map((course) => {
                const startPrice = getStartingPriceInfo(course);
                const isOpen = course.status === "open";
                return (
                  <Link
                    key={course.id}
                    href={`/program/?slug=${encodeURIComponent(course.slug)}`}
                    className="group grid gap-3 py-5 transition-colors hover:bg-secondary/30 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-3"
                  >
                    <div className="sm:col-span-5">
                      <h3 className="font-heading text-base font-bold text-foreground group-hover:text-primary transition-colors sm:text-[17px]">
                        {course.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-muted-foreground">
                        {course.category} | {course.audience}
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-4">
                      {course.subtitle}
                    </p>

                    <div className="flex items-center justify-between gap-3 sm:col-span-3 sm:flex-col sm:items-end sm:justify-center">
                      {isOpen && startPrice ? (
                        <span className="font-mono text-xs tabular-nums text-foreground">
                          Mulai <strong>{startPrice.promoPrice}</strong>{" "}
                          {startPrice.originalPrice && (
                            <s className="text-muted-foreground">
                              {startPrice.originalPrice}
                            </s>
                          )}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-muted-foreground">
                          {course.status === "closed"
                            ? "Pendaftaran Ditutup"
                            : "Segera Hadir"}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 text-xs font-bold text-primary whitespace-nowrap">
                        {isOpen ? "Lihat Detail & Daftar" : "Daftar Waitlist"}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div>
            &copy; 2027 {CLASS_CONFIG.brandName}, Mentor{" "}
            {CLASS_CONFIG.instructor.name}
          </div>
          <div className="font-mono tabular-nums">
            WhatsApp: {CLASS_CONFIG.whatsappDisplay}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/kelas" className="hover:text-foreground transition-colors">
              Portal Belajar
            </Link>
            <Link href="/admin" className="hover:text-foreground transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
