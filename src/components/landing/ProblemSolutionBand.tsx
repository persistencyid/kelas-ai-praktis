import { AlertCircle, CheckCircle2 } from "lucide-react";
import { THREE_GOLDEN_RULES } from "@/data/curriculum";

const PROBLEM_PAIRS = [
  {
    problemTitle: "AI mengarang angka dan fakta dengan nada yakin",
    problemBody:
      "Saat kehabisan informasi, chatbot tetap menjawab lancar. Kalau langsung dipakai ke laporan atau presentasi, risikonya memalukan.",
    solution: THREE_GOLDEN_RULES[1],
  },
  {
    problemTitle: "Hasil tulisan kaku dan harus diketik ulang",
    problemBody:
      "Perintah satu kalimat seperti 'tolong rapikan' membuat AI menebak sendiri audiens, gaya bahasa, dan formatnya.",
    solution: THREE_GOLDEN_RULES[0],
  },
  {
    problemTitle: "Khawatir data kerja bocor dan bingung mulai dari mana",
    problemBody:
      "Banyak pengguna belum mematikan setelan pelatihan model di akun gratis, atau asal menempel catatan rahasia kantor ke kolom chat.",
    solution: THREE_GOLDEN_RULES[2],
  },
];

export function ProblemSolutionBand() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Sticky Editorial Left Column */}
        <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            Pakai AI itu mudah. Memakainya tanpa tertipu halusinasi yang butuh pola.
          </h2>
          <p className="max-w-[65ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
            Daripada mengejar puluhan nama aplikasi yang cepat berganti, di kelas
            ini Anda membangun kebiasaan memberi perintah, mengecek fakta, dan
            menjaga privasi. Polanya tetap kepakai di ChatGPT, Claude, Gemini,
            maupun AI Agent.
          </p>
        </div>

        {/* Hairline Contrast Ledger (replaces generic 3-card icon grid) */}
        <div className="divide-y divide-border border-y border-border lg:col-span-7">
          {PROBLEM_PAIRS.map((item, idx) => (
            <div key={idx} className="py-6 first:pt-4 last:pb-4 space-y-3.5">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    {item.problemTitle}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {item.problemBody}
                  </p>
                </div>
              </div>

              <div className="ml-8 flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3.5 py-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <p className="text-xs font-medium leading-relaxed text-foreground sm:text-sm">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                    Prinsip kelas:
                  </span>{" "}
                  {item.solution}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
