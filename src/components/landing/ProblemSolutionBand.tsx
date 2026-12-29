import { ArrowRight, Check, X } from "lucide-react";

const OLD_WAY = [
  'Perintah asal seperti "tolong rapikan" membuat AI menebak format sendiri.',
  "AI kerap mengarang angka, nama, atau tenggat dengan nada sangat yakin.",
  "Catatan rahasia kantor ditempel tanpa menyamarkan data sensitif.",
];

const NEW_WAY = [
  "Rumus Prompt 5 Baris langsung mengunci format keputusan dan tabel PIC.",
  "Penanda [PERIKSA] memaksa AI menyorot bagian yang belum pasti.",
  "Checklist 8 poin privasi dan cek fakta sebelum dokumen dikirim ke tim.",
];

const PERSONAS = [
  {
    title: "Karyawan & Admin Rapat",
    description:
      "Setiap minggu harus menyusun notulensi, daftar tindak lanjut, dan laporan rapat yang rapi dalam waktu singkat.",
  },
  {
    title: "ASN, Pengurus & Pemilik Usaha",
    description:
      "Sering menelaah dokumen panjang, menyusun ringkasan eksekutif, dan tetap wajib menjaga etika kerahasiaan data.",
  },
  {
    title: "Pemula yang Merasa Gaptek",
    description:
      "Belum pernah coding dan biasanya mundur saat ketemu istilah teknis AI yang rumit. Semua dijelaskan dengan bahasa sehari-hari.",
  },
];

const INPUT_OUTPUT_FLOWS = [
  {
    role: "Transkrip Rapat",
    input: "Rekaman suara atau teks obrolan rapat yang berantakan.",
    output:
      "Notulensi 1 halaman berisi keputusan, tabel PIC, dan tanda [PERIKSA].",
  },
  {
    role: "Catatan Mentah Tim",
    input: "Poin singkat hasil diskusi WhatsApp atau coretan rapat.",
    output: "Ringkasan rapi siap tempel ke email atau grup kerja.",
  },
  {
    role: "Dokumen PDF Panjang",
    input: "File laporan panjang yang dikirim bertahap di akun gratis.",
    output: "Poin inti, risiko utama, dan daftar pertanyaan cek ulang.",
  },
  {
    role: "Alur Agen AI (Laptop)",
    input: "Folder catatan rapat dan template SOP notulensi.",
    output: "Draf laporan terstruktur berulang tanpa mengetik ulang prompt.",
  },
];

export function ProblemSolutionBand() {
  return (
    <section
      id="manfaat"
      className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 space-y-14"
    >
      {/* Cara Lama vs Cara Baru */}
      <div>
        <div className="max-w-2xl space-y-2.5 mb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
            Masalahnya
          </p>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Selama ini masih merapikan hasil rapat sendirian dari nol?
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Banyak orang sudah mencoba AI, tetapi langsung menempel catatan
            mentah tanpa aturan. Hasilnya acak, angka dikarang, dan tetap harus
            diketik ulang.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-rose-500/35 bg-rose-500/[0.06] p-6 space-y-4">
            <span className="inline-flex rounded-full border border-rose-500/35 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-700 dark:text-rose-400">
              Cara Lama
            </span>
            <h3 className="font-heading text-xl font-bold text-foreground">
              1 orang mengerjakan semuanya manual
            </h3>
            <ul className="space-y-3">
              {OLD_WAY.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
                    <X className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-primary/40 bg-primary/[0.07] p-6 space-y-4">
            <span className="inline-flex rounded-full border border-primary/35 bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
              Cara Baru
            </span>
            <h3 className="font-heading text-xl font-bold text-foreground">
              AI menyusun draf rapi, Anda pegang kendali akhir
            </h3>
            <ul className="space-y-3">
              {NEW_WAY.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-primary/35 bg-primary/10 px-5 py-4 space-y-1">
          <p className="text-sm font-bold text-foreground sm:text-base">
            Keputusan penting dan cek fakta tetap di tangan Anda.
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            AI membantu mempercepat draf dan merapikan alur kerja. Angka,
            tanggal, nama, dan persetujuan akhir selalu diverifikasi manusia.
          </p>
        </div>
      </div>

      {/* Siapa yang Cocok */}
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary mb-2">
          Siapa yang cocok
        </p>
        <h3 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl mb-5">
          Kelas ini buat Anda kalau...
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {PERSONAS.map((persona) => (
            <div
              key={persona.title}
              className="rounded-2xl border border-border bg-card p-5 space-y-2"
            >
              <h4 className="font-heading text-lg font-bold text-foreground">
                {persona.title}
              </h4>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {persona.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Input -> Output */}
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary mb-2">
          Alur Nyata
        </p>
        <h3 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl mb-5">
          Yang Anda kasih, yang AI balikin
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INPUT_OUTPUT_FLOWS.map((flow) => (
            <div
              key={flow.role}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5"
            >
              <div className="space-y-2">
                <h4 className="font-heading text-base font-extrabold text-foreground">
                  {flow.role}
                </h4>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <span className="font-semibold text-foreground/80">
                    Input:
                  </span>{" "}
                  {flow.input}
                </p>
              </div>
              <div className="border-t border-border pt-3 space-y-1">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-primary">
                  <ArrowRight className="h-3 w-3" />
                  Hasil
                </span>
                <p className="text-xs font-semibold leading-relaxed text-foreground">
                  {flow.output}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
