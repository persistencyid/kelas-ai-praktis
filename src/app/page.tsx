"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MasterclassLandingView } from "@/components/landing/MasterclassLandingView";
import { apiUrl } from "@/lib/api";
import {
  CourseItem,
  DEFAULT_COURSES,
  getStartingPriceInfo,
} from "@/data/courses";

export default function MasterclassHomePage() {
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [selectedPkgId, setSelectedPkgId] = useState<string>("zoom-ebook");
  const [recommendedPath, setRecommendedPath] = useState<"A" | "B" | null>(
    null
  );
  const [recommendedDevice, setRecommendedDevice] = useState<string>("");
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
        if (
          !active ||
          !data.ok ||
          !Array.isArray(data.courses) ||
          data.courses.length === 0
        ) {
          return;
        }
        setCourses(data.courses);
        const feat =
          data.courses.find((c) => c.isFeatured) ?? data.courses[0];
        const activePkgs = feat.packages.filter((p) => p.isActive);
        if (activePkgs.length > 0) {
          const rec = activePkgs.find((p) => p.isRecommended) ?? activePkgs[0];
          setSelectedPkgId((curr) =>
            activePkgs.some((p) => p.id === curr) ? curr : rec.id
          );
        }
      } catch {
        // Keep DEFAULT_COURSES on network failure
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

  const listCourses = courses.filter((course) => {
    if (filter === "open") return course.status === "open";
    if (filter === "coming_soon") return course.status === "coming_soon";
    return course.id !== featured.id;
  });

  const openCount = courses.filter((c) => c.status === "open").length;
  const soonCount = courses.filter((c) => c.status === "coming_soon").length;

  const otherCoursesSection = (
    <section
      id="kelas-lain"
      className="scroll-mt-20 border-t border-border/80 bg-muted/35 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
              Katalog Multi-Kelas
            </p>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {filter === "all"
                ? "Kelas lainnya di persistencyID"
                : filter === "open"
                ? "Kelas yang sedang dibuka"
                : "Kelas segera hadir"}
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Selain kelas aktif {featured.title}, berikut program lain yang
              segera dibuka dan dapat dikelola langsung dari dashboard Admin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                  className="group grid gap-3 py-5 transition-colors hover:bg-card/60 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-3"
                >
                  <div className="sm:col-span-5">
                    <h3 className="font-heading text-base font-bold text-foreground transition-colors group-hover:text-primary sm:text-[17px]">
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

                    <span className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary whitespace-nowrap">
                      {isOpen ? "Lihat Detail & Daftar" : "Daftar Waitlist"}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </section>
  );

  return (
    <MasterclassLandingView
      course={featured}
      selectedPackageId={selectedPkgId}
      onSelectPackage={setSelectedPkgId}
      recommendedPath={recommendedPath}
      recommendedDevice={recommendedDevice}
      onApplyRecommendation={(path, deviceLabel) => {
        setRecommendedPath(path);
        setRecommendedDevice(deviceLabel);
      }}
      showCatalogLink
      otherCoursesSlot={otherCoursesSection}
    />
  );
}
