"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Users,
  Video,
} from "lucide-react";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { BatchScheduleSection } from "@/components/landing/BatchScheduleSection";
import { ClassFaqSection } from "@/components/landing/ClassFaqSection";
import { ClassHero } from "@/components/landing/ClassHero";
import { CurriculumRoadmap } from "@/components/landing/CurriculumRoadmap";
import { PathFinderQuiz } from "@/components/landing/PathFinderQuiz";
import { ProblemSolutionBand } from "@/components/landing/ProblemSolutionBand";
import { PromptSimulator } from "@/components/landing/PromptSimulator";
import { RegistrationWizard } from "@/components/landing/RegistrationWizard";
import { CinematicFooter } from "@/components/ui/motion-footer";
import { Badge } from "@/components/ui/badge";
import { apiUrl } from "@/lib/api";
import {
  CourseItem,
  DEFAULT_COURSES,
  getDefaultCourseBySlug,
} from "@/data/courses";

function ProgramDetailContent() {
  const searchParams = useSearchParams();
  const slugParam = (searchParams.get("slug") || "notulensi-agen-ai").trim();
  const pkgParam = (searchParams.get("pkg") || "").trim();

  const initialCourse =
    getDefaultCourseBySlug(slugParam) ?? DEFAULT_COURSES[0];

  const [course, setCourse] = useState<CourseItem>(initialCourse);
  const [notFound, setNotFound] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<string>(() => {
    if (pkgParam) return pkgParam;
    const rec =
      initialCourse.packages.find((p) => p.isActive && p.isRecommended) ??
      initialCourse.packages.find((p) => p.isActive);
    return rec?.id ?? "waitlist";
  });
  const [recommendedPath, setRecommendedPath] = useState<"A" | "B" | null>(
    null
  );
  const [recommendedDevice, setRecommendedDevice] = useState<string>("");

  useEffect(() => {
    let active = true;
    async function loadCourse() {
      const localMatch = getDefaultCourseBySlug(slugParam);
      if (localMatch && active) {
        setCourse(localMatch);
        setNotFound(false);
      }

      try {
        const res = await fetch(
          apiUrl(`/courses?slug=${encodeURIComponent(slugParam)}`),
          { cache: "no-store" }
        );
        if (res.status === 404) {
          if (active && !localMatch) setNotFound(true);
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as {
          ok?: boolean;
          course?: CourseItem;
        };
        if (!active || !data.ok || !data.course) return;
        setCourse(data.course);
        setNotFound(false);

        const activePkgs = data.course.packages.filter((p) => p.isActive);
        if (activePkgs.length > 0 && data.course.status === "open") {
          const matchFromQuery = pkgParam
            ? activePkgs.find((p) => p.id === pkgParam)
            : null;
          const fallbackPkg =
            activePkgs.find((p) => p.isRecommended) ?? activePkgs[0];
          setSelectedPackageId((curr) => {
            if (matchFromQuery) return matchFromQuery.id;
            if (activePkgs.some((p) => p.id === curr)) return curr;
            return fallbackPkg.id;
          });
        } else {
          setSelectedPackageId("waitlist");
        }
      } catch {
        // Keep local default when offline
      }
    }

    loadCourse();
    const onRefresh = () => loadCourse();
    window.addEventListener("kelas-ai-batch-updated", onRefresh);
    return () => {
      active = false;
      window.removeEventListener("kelas-ai-batch-updated", onRefresh);
    };
  }, [slugParam, pkgParam]);

  const handleApplyRecommendation = (path: "A" | "B", deviceLabel: string) => {
    setRecommendedPath(path);
    setRecommendedDevice(deviceLabel);
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SiteHeader mode="catalog" />
        <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center space-y-4">
          <h1 className="font-heading text-2xl font-bold">
            Kelas tidak ditemukan
          </h1>
          <p className="text-sm text-muted-foreground">
            Tautan kelas yang Anda buka mungkin sudah berubah atau dihapus.
          </p>
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Katalog Kelas
          </Link>
        </main>
      </div>
    );
  }

  // Full interactive experience for classes with showInteractiveDemo (Notulensi Agen AI)
  if (course.showInteractiveDemo) {
    return (
      <div className="relative min-h-screen w-full overflow-x-hidden bg-background font-sans selection:bg-primary/20">
        <main className="relative z-10 min-h-screen w-full rounded-b-3xl border-b border-border bg-background shadow-2xl">
          <SiteHeader mode="landing" />
          <ClassHero course={course} />
          <ProblemSolutionBand />
          <PromptSimulator />
          <CurriculumRoadmap />
          <PathFinderQuiz onApplyRecommendation={handleApplyRecommendation} />
          <BatchScheduleSection
            course={course}
            selectedPackageId={selectedPackageId}
            onSelectPackage={setSelectedPackageId}
          />
          <RegistrationWizard
            course={course}
            selectedPackageId={selectedPackageId}
            onSelectPackage={setSelectedPackageId}
            recommendedPath={recommendedPath}
            recommendedDevice={recommendedDevice}
          />
          <ClassFaqSection />
        </main>
        <CinematicFooter mode="landing" />
      </div>
    );
  }

  // Dynamic detail layout for Waitlist courses and any newly added course from /admin
  const seatRemaining = course.seatRemaining ?? course.seatTotal;
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background text-foreground font-sans">
      <SiteHeader mode="catalog" />

      <main>
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 space-y-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Katalog Kelas
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{course.category}</Badge>
              <Badge
                className={
                  course.status === "open"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }
              >
                {course.status === "open"
                  ? `${course.name} Dibuka`
                  : course.status === "coming_soon"
                  ? "Segera Hadir (Waitlist)"
                  : "Pendaftaran Ditutup"}
              </Badge>
            </div>

            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:leading-[1.08]">
              {course.title}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {course.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <strong className="font-semibold text-foreground">
                  {course.startDateFull}
                </strong>
              </span>
              <span className="inline-flex items-center gap-2">
                <Video className="h-4 w-4 text-primary" />
                {course.format}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                {course.scheduleDetail}
              </span>
              {course.status === "open" && (
                <span className="inline-flex items-center gap-2 font-mono text-xs tabular-nums">
                  <Users className="h-4 w-4 text-primary" />
                  <strong className="text-foreground">
                    {seatRemaining}/{course.seatTotal}
                  </strong>{" "}
                  kursi tersedia
                </span>
              )}
            </div>

            <div className="pt-1">
              <a
                href="#daftar"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-cta px-6 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover active:scale-[0.98]"
              >
                {course.status === "open"
                  ? "Pilih Paket & Daftar"
                  : course.status === "coming_soon"
                  ? "Masuk Daftar Tunggu"
                  : "Hubungi via WhatsApp"}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {(course.highlights.length > 0 || course.syllabus.length > 0) && (
          <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
            <div className="grid gap-10 lg:grid-cols-12">
              {course.highlights.length > 0 && (
                <div className="space-y-4 lg:col-span-5">
                  <h2 className="font-heading text-2xl font-bold text-foreground">
                    Yang akan dipelajari
                  </h2>
                  <ul className="space-y-3">
                    {course.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="pt-2 text-xs text-muted-foreground">
                    Cocok untuk: <strong className="text-foreground">{course.audience}</strong>
                  </p>
                </div>
              )}

              {course.syllabus.length > 0 && (
                <div className="space-y-4 lg:col-span-7">
                  <h2 className="font-heading text-2xl font-bold text-foreground">
                    Rencana materi
                  </h2>
                  <div className="divide-y divide-border border-y border-border">
                    {course.syllabus.map((mod, idx) => (
                      <div key={idx} className="py-4">
                        <h3 className="text-sm font-bold text-foreground sm:text-base">
                          {mod.title}
                        </h3>
                        {mod.summary && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            {mod.summary}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {course.status === "open" &&
          course.packages.filter((p) => p.isActive).length > 0 && (
            <BatchScheduleSection
              course={course}
              selectedPackageId={selectedPackageId}
              onSelectPackage={setSelectedPackageId}
            />
          )}

        <RegistrationWizard
          course={course}
          selectedPackageId={selectedPackageId}
          onSelectPackage={setSelectedPackageId}
          recommendedPath={recommendedPath}
          recommendedDevice={recommendedDevice}
        />
      </main>

      <CinematicFooter mode="landing" />
    </div>
  );
}

export default function ProgramDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      }
    >
      <ProgramDetailContent />
    </Suspense>
  );
}
