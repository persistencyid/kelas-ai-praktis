"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BUSINESS_PRECHECKS,
  DOCUMENT_CHECKLIST,
  FIVE_SAFE_RULES,
  FOLLOWUP_4_WEEKS,
  GRADUATION_CRITERIA,
  PRACTICE_TEXT_LONG,
  PRACTICE_TEXT_SHORT,
  PROMPTS,
} from "@/data/curriculum";
import { copyToClipboard, downloadTextFile } from "@/lib/download";
import { useBrowserStorage } from "@/lib/storage";

interface FactRow {
  id: string;
  claim: string;
  sourceInText: string;
  sourceUsed: string;
  status: "belum" | "cocok" | "beda" | "belum-ketemu";
  note: string;
}

export interface PracticeMetaSummary {
  participantName: string;
  selectedPath: "A" | "B" | "";
  criteriaCompletedCount: number;
}

interface PracticeState {
  participantName: string;
  safeRulesChecked: boolean[];
  sesi1Summary: string;
  prompt5: {
    konteks: string;
    tujuan: string;
    batasan: string;
    contoh: string;
    hasilAkhir: string;
  };
  p4Info: {
    judul: string;
    pembicara: string;
    tanggal: string;
    sumber: string;
    transkrip: string;
  };
  factRows: FactRow[];
  selectedPath: "A" | "B" | "";
  agentSafetyChecked: boolean[];
  documentChecklist: boolean[];
  workCard: {
    tujuan: string;
    pemakai: string;
    prompt: string;
    contohHasil: string;
  };
  businessCard: {
    ide: string;
    siapaButuh: string;
    tawaran: string;
    modalKecil: string;
    hargaDugaan: string;
    risiko: string;
    prechecks: boolean[];
  };
  plan7Days: {
    day1: string;
    day2to4: string;
    day5: string;
    day6to7: string;
  };
  graduationCriteria: boolean[];
}

export const PRACTICE_STORAGE_KEY = "kelas-ai-praktis-workbench-v2";

export const DEFAULT_PRACTICE_STATE: PracticeState = {
  participantName: "",
  safeRulesChecked: [false, false, false, false, false],
  sesi1Summary: "",
  prompt5: {
    konteks: "Saya menyusun notulensi rapat internal untuk tim kerja.",
    tujuan: "Buat ringkasan 1 halaman yang rapi dan mudah dibaca.",
    batasan:
      "Bahasa Indonesia lugas, gaya dokumen profesional, jangan mengarang angka atau PIC.",
    contoh: "",
    hasilAkhir: "Judul, 5 poin utama, tabel tindak lanjut, dan daftar [PERIKSA].",
  },
  p4Info: {
    judul: "",
    pembicara: "",
    tanggal: "tidak diketahui",
    sumber: "",
    transkrip: "",
  },
  factRows: [
    {
      id: "1",
      claim: "Rata-rata staf menghabiskan 4 sampai 6 jam per minggu merapikan catatan rapat",
      sourceInText: "Data operasional Mbak Dini di transkrip",
      sourceUsed: "",
      status: "belum",
      note: "",
    },
  ],
  selectedPath: "",
  agentSafetyChecked: [false, false, false],
  documentChecklist: Array(DOCUMENT_CHECKLIST.length).fill(false),
  workCard: {
    tujuan: "",
    pemakai: "",
    prompt: "",
    contohHasil: "",
  },
  businessCard: {
    ide: "",
    siapaButuh: "",
    tawaran: "",
    modalKecil: "",
    hargaDugaan: "",
    risiko: "",
    prechecks: [false, false, false, false],
  },
  plan7Days: {
    day1: "",
    day2to4: "",
    day5: "",
    day6to7: "",
  },
  graduationCriteria: Array(GRADUATION_CRITERIA.length).fill(false),
};

export interface PracticeWorkbenchProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function PracticeWorkbench({
  activeTab,
  onTabChange,
}: PracticeWorkbenchProps) {
  const [state, setState, resetStorage] = useBrowserStorage<PracticeState>(
    PRACTICE_STORAGE_KEY,
    DEFAULT_PRACTICE_STATE
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const assembledPrompt5 = `KONTEKS : ${state.prompt5.konteks || "[isi konteks]"}
TUJUAN  : ${state.prompt5.tujuan || "[isi tujuan]"}
BATASAN : ${state.prompt5.batasan || "[isi batasan]"}
CONTOH  : ${state.prompt5.contoh || "(kosong)"}
HASIL AKHIR: ${state.prompt5.hasilAkhir || "[isi hasil akhir]"}`;

  const prompt5Valid =
    state.prompt5.konteks.trim().length > 0 &&
    state.prompt5.tujuan.trim().length > 0 &&
    state.prompt5.batasan.trim().length > 0 &&
    state.prompt5.hasilAkhir.trim().length > 0;

  const assembledP4 = `KONTEKS : Saya menyusun notulensi lengkap dari rapat/webinar untuk tim. Teks di bawah adalah transkrip otomatis sehingga mungkin ada salah dengar nama, istilah, atau angka.
INFO MATERI:
- Judul      : ${state.p4Info.judul || "[ISI JUDUL]"}
- Pembicara  : ${state.p4Info.pembicara || "[ISI PEMBICARA]"}
- Tanggal    : ${state.p4Info.tanggal || "tidak diketahui"}
- Sumber     : ${state.p4Info.sumber || "[ISI TAUTAN REKAMAN]"}
TUJUAN  : Susun dokumen notulensi lengkap yang rapi.
BATASAN :
- Bahasa Indonesia lugas dan profesional, tanpa basa-basi lisan atau pengumuman di luar topik.
- Susun dengan bagian bernomor (I., II., III.).
- JANGAN mengarang angka, tanggal, atau sumber. Jika tidak disebut di teks, tulis "[SUMBER: CARI]".
- Beri tanda [PERIKSA] pada bagian apa pun yang meragukan.
HASIL AKHIR: judul, kartu info materi, isi per bagian, tindak lanjut, dan tabel "Daftar fakta & angka yang harus saya cek".

TRANSKRIP:
${state.p4Info.transkrip || "[TEMPEL TRANSKRIP DI SINI]"}`;

  const splitTranscript = (text: string): string[] => {
    const clean = text.trim();
    if (!clean) return [];
    const chunkSize = Math.ceil(clean.length / 3);
    return [
      clean.slice(0, chunkSize),
      clean.slice(chunkSize, chunkSize * 2),
      clean.slice(chunkSize * 2),
    ].filter(Boolean);
  };

  const transcriptParts = splitTranscript(state.p4Info.transkrip);

  const exportAllPracticeMarkdown = () => {
    const nama = state.participantName || "Peserta";
    const lines = [
      `# Lembar Kerja Kelas AI Praktis (${nama})`,
      `Tanggal unduh: ${new Date().toLocaleDateString("id-ID")}`,
      "",
      "## Sesi 1: 5 Aturan Aman dan Ringkasan P1",
      ...FIVE_SAFE_RULES.map(
        (r, i) => `- [${state.safeRulesChecked[i] ? "x" : " "}] ${r}`
      ),
      "",
      "### Catatan Ringkasan Sesi 1:",
      state.sesi1Summary || "_(belum diisi)_",
      "",
      "## Sesi 2: Prompt Rumus 5 Baris",
      "```",
      assembledPrompt5,
      "```",
      "",
      "## Sesi 3 dan 5: Kartu Cek Fakta dan Sumber",
      "| No | Fakta / Angka | Sumber di Teks | Sumber Dicek | Hasil | Catatan |",
      "|---|---|---|---|---|---|",
      ...state.factRows.map(
        (row, idx) =>
          `| ${idx + 1} | ${row.claim} | ${row.sourceInText} | ${
            row.sourceUsed || "-"
          } | ${row.status} | ${row.note || "-"} |`
      ),
      "",
      `## Sesi 4: Pilihan Jalur (${
        state.selectedPath ? `Jalur ${state.selectedPath}` : "Belum dipilih"
      })`,
      "",
      "## Sesi 5: Daftar Periksa Dokumen Final (8 Poin)",
      ...DOCUMENT_CHECKLIST.map(
        (item, i) => `- [${state.documentChecklist[i] ? "x" : " "}] ${item}`
      ),
      "",
      "## Sesi 6: Kartu Pemakaian AI untuk Kerja dan Belajar",
      `- Tujuan: ${state.workCard.tujuan || "-"}`,
      `- Pemakai: ${state.workCard.pemakai || "-"}`,
      `- Prompt:\n${state.workCard.prompt || "-"}`,
      `- Contoh hasil terverifikasi:\n${state.workCard.contohHasil || "-"}`,
      "",
      "## Sesi 6: Kartu Ide Usaha",
      `- Ide (1 kalimat): ${state.businessCard.ide || "-"}`,
      `- Siapa yang butuh & masalahnya: ${state.businessCard.siapaButuh || "-"}`,
      `- Solusi & pembeda: ${state.businessCard.tawaran || "-"}`,
      `- Modal paling kecil: ${state.businessCard.modalKecil || "-"}`,
      `- Dugaan cara bayar & harga: ${state.businessCard.hargaDugaan || "-"}`,
      `- Risiko terbesar: ${state.businessCard.risiko || "-"}`,
      "",
      "### Pemeriksaan Awal:",
      ...BUSINESS_PRECHECKS.map(
        (p, i) => `- [${state.businessCard.prechecks[i] ? "x" : " "}] ${p}`
      ),
      "",
      "## Sesi 6: Rencana Uji 7 Hari",
      `- Hari 1: ${state.plan7Days.day1 || "-"}`,
      `- Hari 2 sampai 4: ${state.plan7Days.day2to4 || "-"}`,
      `- Hari 5: ${state.plan7Days.day5 || "-"}`,
      `- Hari 6 sampai 7: ${state.plan7Days.day6to7 || "-"}`,
      "",
      "## Kriteria Lulus Kelas",
      ...GRADUATION_CRITERIA.map(
        (c, i) => `- [${state.graduationCriteria[i] ? "x" : " "}] ${c}`
      ),
    ];

    downloadTextFile(
      `lembar-kerja-ai-${nama.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`,
      lines.join("\n")
    );
  };

  const resetProgress = () => {
    resetStorage();
  };

  return (
    <section id="praktik" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ruang Praktik dan Lembar Kerja
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Isian Anda tersimpan otomatis di browser. Setelah selesai, unduh
            seluruh hasil ke berkas `.md` atau cetak ke PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="gap-1.5"
          >
            <Printer className="h-4 w-4" />
            Cetak / PDF
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={exportAllPracticeMarkdown}
            className="gap-1.5"
          >
            <Download className="h-4 w-4" />
            Unduh Semua Hasil (.md)
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetProgress}
            className="gap-1 text-muted-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Participant Name */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center rounded-xl border border-border bg-card p-3.5">
        <label
          htmlFor="participant-name"
          className="text-sm font-semibold whitespace-nowrap"
        >
          Nama Peserta:
        </label>
        <Input
          id="participant-name"
          placeholder="Tulis nama Anda (otomatis terhubung ke Sertifikat & ekspor)..."
          value={state.participantName}
          onChange={(e) =>
            setState((s) => ({ ...s, participantName: e.target.value }))
          }
          className="max-w-md bg-background"
        />
      </div>

      <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 h-auto p-1">
          <TabsTrigger value="1" className="py-2 text-xs sm:text-sm">
            Sesi 1
          </TabsTrigger>
          <TabsTrigger value="2" className="py-2 text-xs sm:text-sm">
            Sesi 2
          </TabsTrigger>
          <TabsTrigger value="3" className="py-2 text-xs sm:text-sm">
            Sesi 3
          </TabsTrigger>
          <TabsTrigger value="4" className="py-2 text-xs sm:text-sm">
            Sesi 4
          </TabsTrigger>
          <TabsTrigger value="5" className="py-2 text-xs sm:text-sm">
            Sesi 5
          </TabsTrigger>
          <TabsTrigger value="6" className="py-2 text-xs sm:text-sm">
            Sesi 6 &amp; Lulus
          </TabsTrigger>
        </TabsList>

        {/* SESI 1 */}
        <TabsContent value="1" className="mt-4 space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  1. Checklist 5 Aturan Aman
                </CardTitle>
                <CardDescription className="text-xs">
                  Centang seluruh aturan privasi &amp; keamanan ini sebelum praktik.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {FIVE_SAFE_RULES.map((rule, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-3 text-sm cursor-pointer"
                  >
                    <Checkbox
                      checked={state.safeRulesChecked[idx]}
                      onCheckedChange={(checked) => {
                        const next = [...state.safeRulesChecked];
                        next[idx] = Boolean(checked);
                        setState((s) => ({ ...s, safeRulesChecked: next }));
                      }}
                      className="mt-0.5"
                    />
                    <span
                      className={
                        state.safeRulesChecked[idx]
                          ? "text-muted-foreground line-through"
                          : ""
                      }
                    >
                      {rule}
                    </span>
                  </label>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  2. Praktik Ringkas Teks (Prompt P1)
                </CardTitle>
                <CardDescription className="text-xs">
                  Salin P1 + Teks Latihan Singkat ke chatbot Anda, lalu tempel
                  hasil 5 poinnya di bawah untuk diperiksa kesesuaiannya.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    handleCopy(
                      "s1-p1",
                      PROMPTS[0].prompt.replace(
                        "[ISI DI SINI]",
                        PRACTICE_TEXT_SHORT
                      )
                    )
                  }
                  className="gap-1.5"
                >
                  {copiedKey === "s1-p1" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Salin P1 + Teks Latihan Sesi 1
                </Button>
                <p className="rounded-lg border border-border/70 bg-muted/40 p-2.5 text-xs text-muted-foreground line-clamp-4">
                  {PRACTICE_TEXT_SHORT}
                </p>
                <Textarea
                  rows={5}
                  placeholder="Tempel hasil 5 poin dari chatbot di sini, lalu coret poin apa pun yang tidak ada di teks asli..."
                  value={state.sesi1Summary}
                  onChange={(e) =>
                    setState((s) => ({ ...s, sesi1Summary: e.target.value }))
                  }
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SESI 2 */}
        <TabsContent value="2" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    Prompt Builder: Rumus 5 Baris (P2)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Empat baris wajib (KONTEKS, TUJUAN, BATASAN, HASIL AKHIR).
                    Baris CONTOH opsional.
                  </CardDescription>
                </div>
                <Badge variant={prompt5Valid ? "default" : "destructive"}>
                  {prompt5Valid
                    ? "4 Baris Wajib Lengkap"
                    : "Lengkapi 4 Baris Wajib"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold">KONTEKS (wajib)</label>
                  <Input
                    value={state.prompt5.konteks}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        prompt5: { ...s.prompt5, konteks: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">TUJUAN (wajib)</label>
                  <Input
                    value={state.prompt5.tujuan}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        prompt5: { ...s.prompt5, tujuan: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">BATASAN (wajib)</label>
                  <Textarea
                    rows={2}
                    value={state.prompt5.batasan}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        prompt5: { ...s.prompt5, batasan: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">
                    CONTOH (opsional)
                  </label>
                  <Input
                    placeholder="Boleh dikosongkan"
                    value={state.prompt5.contoh}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        prompt5: { ...s.prompt5, contoh: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">
                    HASIL AKHIR (wajib)
                  </label>
                  <Input
                    value={state.prompt5.hasilAkhir}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        prompt5: { ...s.prompt5, hasilAkhir: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Pratinjau Prompt Jadi
                  </p>
                  <pre className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-[#0c111d] p-4 font-mono text-xs leading-relaxed text-slate-100">
                    {assembledPrompt5}
                  </pre>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleCopy("s2-p5", assembledPrompt5)}
                    className="gap-1.5"
                  >
                    {copiedKey === "s2-p5" ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Salin Prompt 5 Baris
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      downloadTextFile(
                        "transkrip-latihan-rapat-webinar.txt",
                        PRACTICE_TEXT_LONG
                      )
                    }
                    className="gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh Transkrip Latihan
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SESI 3 */}
        <TabsContent value="3" className="mt-4 space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  1. Generator Prompt Notulensi Lengkap (P4 &amp; P5)
                </CardTitle>
                <CardDescription className="text-xs">
                  Isi info materi dan tempel transkrip (atau muat contoh
                  latihan). Teks panjang otomatis dipecah 3 bagian untuk dikirim
                  bertahap di HP.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="Judul rapat / webinar"
                    value={state.p4Info.judul}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        p4Info: { ...s.p4Info, judul: e.target.value },
                      }))
                    }
                  />
                  <Input
                    placeholder="Nama pembicara / pemimpin rapat"
                    value={state.p4Info.pembicara}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        p4Info: { ...s.p4Info, pembicara: e.target.value },
                      }))
                    }
                  />
                  <Input
                    placeholder="Tanggal (atau tidak diketahui)"
                    value={state.p4Info.tanggal}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        p4Info: { ...s.p4Info, tanggal: e.target.value },
                      }))
                    }
                  />
                  <Input
                    placeholder="Tautan video / sumber rekaman"
                    value={state.p4Info.sumber}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        p4Info: { ...s.p4Info, sumber: e.target.value },
                      }))
                    }
                  />
                </div>

                <Textarea
                  rows={4}
                  placeholder="Tempel transkrip rapat/webinar di sini..."
                  value={state.p4Info.transkrip}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      p4Info: { ...s.p4Info, transkrip: e.target.value },
                    }))
                  }
                />

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        p4Info: {
                          judul: "Evaluasi Produktivitas & Uji Layanan UMKM",
                          pembicara: "Tim Operasional",
                          tanggal: "Latihan Kelas",
                          sumber: "transkrip-latihan-rapat-webinar.txt",
                          transkrip: PRACTICE_TEXT_LONG,
                        },
                      }))
                    }
                  >
                    Muat Contoh Transkrip
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleCopy("s3-p4", assembledP4)}
                    className="gap-1.5"
                  >
                    {copiedKey === "s3-p4" ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Salin Prompt P4 Utuh
                  </Button>
                  {transcriptParts.length > 1 &&
                    transcriptParts.map((part, i) => (
                      <Button
                        key={i}
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleCopy(
                            `s3-part-${i}`,
                            `BAGIAN ${i + 1} dari ${transcriptParts.length}:\n${part}`
                          )
                        }
                      >
                        {copiedKey === `s3-part-${i}`
                          ? `Bagian ${i + 1} Tersalin`
                          : `Salin Bagian ${i + 1}/${transcriptParts.length}`}
                      </Button>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">
                      2. Kartu Cek Fakta &amp; Sumber
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Catat hasil verifikasi angka, tanggal, nama PIC, dan
                      sumber resmi.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        factRows: [
                          ...s.factRows,
                          {
                            id: String(Date.now()),
                            claim: "",
                            sourceInText: "",
                            sourceUsed: "",
                            status: "belum",
                            note: "",
                          },
                        ],
                      }))
                    }
                    className="gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Baris
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[380px] overflow-y-auto">
                {state.factRows.map((row, idx) => (
                  <div
                    key={row.id}
                    className="rounded-lg border border-border/80 bg-muted/25 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold">
                        Fakta #{idx + 1}
                      </span>
                      {state.factRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setState((s) => ({
                              ...s,
                              factRows: s.factRows.filter(
                                (r) => r.id !== row.id
                              ),
                            }))
                          }
                          className="text-muted-foreground hover:text-destructive cursor-pointer"
                          aria-label="Hapus baris"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <Input
                      placeholder="Ringkasan angka / fakta / nama penting..."
                      value={row.claim}
                      onChange={(e) => {
                        const next = [...state.factRows];
                        next[idx] = { ...row, claim: e.target.value };
                        setState((s) => ({ ...s, factRows: next }));
                      }}
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Input
                        placeholder="Sumber di transkrip"
                        value={row.sourceInText}
                        onChange={(e) => {
                          const next = [...state.factRows];
                          next[idx] = { ...row, sourceInText: e.target.value };
                          setState((s) => ({ ...s, factRows: next }));
                        }}
                      />
                      <Input
                        placeholder="Dokumen / rujukan asli yang dipakai cek"
                        value={row.sourceUsed}
                        onChange={(e) => {
                          const next = [...state.factRows];
                          next[idx] = { ...row, sourceUsed: e.target.value };
                          setState((s) => ({ ...s, factRows: next }));
                        }}
                      />
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <select
                        aria-label="Hasil verifikasi fakta"
                        value={row.status}
                        onChange={(e) => {
                          const next = [...state.factRows];
                          next[idx] = {
                            ...row,
                            status: e.target.value as FactRow["status"],
                          };
                          setState((s) => ({ ...s, factRows: next }));
                        }}
                        className="h-9 rounded-md border border-input bg-background px-3 text-xs"
                      >
                        <option value="belum">Status: Belum dicek</option>
                        <option value="cocok">Cocok</option>
                        <option value="beda">Ada perbedaan</option>
                        <option value="belum-ketemu">Belum ketemu sumbernya</option>
                      </select>
                      <Input
                        placeholder="Catatan koreksi / konfirmasi tim"
                        value={row.note}
                        onChange={(e) => {
                          const next = [...state.factRows];
                          next[idx] = { ...row, note: e.target.value };
                          setState((s) => ({ ...s, factRows: next }));
                        }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SESI 4 */}
        <TabsContent value="4" className="mt-4 space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  1. Cek Spesifikasi Perangkat
                </CardTitle>
                <CardDescription className="text-xs">
                  Jalankan perintah ini di Terminal Mac (atau cek Settings di
                  Windows) sebelum memilih Jalur B.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <pre className="rounded-xl border border-slate-800 bg-[#0c111d] p-3.5 font-mono text-xs leading-relaxed text-slate-100 overflow-x-auto">
                  {`sw_vers -productVersion\nuname -m\nsysctl -n hw.memsize\ndf -h /`}
                </pre>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    handleCopy(
                      "s4-cmd",
                      "sw_vers -productVersion && uname -m && sysctl -n hw.memsize && df -h /"
                    )
                  }
                  className="gap-1.5"
                >
                  {copiedKey === "s4-cmd" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Salin Perintah Cek Mac
                </Button>
                <p className="text-xs text-muted-foreground">
                  <strong>Windows:</strong> buka <em>Settings → System → About</em>{" "}
                  dan <em>Storage</em>.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  2. Pilih Jalur Belajar &amp; Keselamatan AI Agent
                </CardTitle>
                <CardDescription className="text-xs">
                  Semua peserta bisa lulus penuh lewat Jalur A. Jalur B opsional
                  untuk eksplorasi AI Agent di laptop.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, selectedPath: "A" }))}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      state.selectedPath === "A"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:bg-muted/40"
                    }`}
                  >
                    <p className="text-sm font-bold">Jalur A (Wajib)</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Chatbot di HP / browser tanpa instalasi.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, selectedPath: "B" }))}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      state.selectedPath === "B"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:bg-muted/40"
                    }`}
                  >
                    <p className="text-sm font-bold">Jalur B (Opsional)</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      AI Agent + SOP (Skill) di laptop.
                    </p>
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    3 Aturan Keselamatan AI Agent
                  </p>
                  {[
                    "Selalu baca permintaan izin sebelum menyetujui agent mengubah/menghapus file.",
                    "Kerjakan di folder proyek khusus, bukan di folder Documents/Desktop utama.",
                    "Simpan cadangan file penting sebelum memberi tugas besar.",
                  ].map((txt, i) => (
                    <label
                      key={i}
                      className="flex items-start gap-2.5 text-xs cursor-pointer"
                    >
                      <Checkbox
                        checked={state.agentSafetyChecked[i]}
                        onCheckedChange={(checked) => {
                          const next = [...state.agentSafetyChecked];
                          next[i] = Boolean(checked);
                          setState((s) => ({ ...s, agentSafetyChecked: next }));
                        }}
                        className="mt-0.5"
                      />
                      <span>{txt}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SESI 5 */}
        <TabsContent value="5" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    Daftar Periksa Dokumen Final Sebelum Dibagikan (8 Poin)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Pastikan seluruh 8 poin terpenuhi sebelum mengekspor dokumen
                    ke PDF.
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="font-mono">
                  {state.documentChecklist.filter(Boolean).length} /{" "}
                  {DOCUMENT_CHECKLIST.length} Terpenuhi
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {DOCUMENT_CHECKLIST.map((item, idx) => (
                <label
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-border/70 p-3 text-sm cursor-pointer hover:bg-muted/30"
                >
                  <Checkbox
                    checked={state.documentChecklist[idx]}
                    onCheckedChange={(checked) => {
                      const next = [...state.documentChecklist];
                      next[idx] = Boolean(checked);
                      setState((s) => ({ ...s, documentChecklist: next }));
                    }}
                    className="mt-0.5"
                  />
                  <span
                    className={
                      state.documentChecklist[idx]
                        ? "text-muted-foreground line-through"
                        : ""
                    }
                  >
                    {item}
                  </span>
                </label>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SESI 6 + KRITERIA LULUS */}
        <TabsContent value="6" className="mt-4 space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  1. Kartu Pemakaian AI untuk Kerja &amp; Belajar (P8)
                </CardTitle>
                <CardDescription className="text-xs">
                  Simpan kombinasi prompt &amp; hasil yang sudah dicek untuk dipakai
                  berulang.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  placeholder="Tujuan (mis. kartu belajar, ringkasan SOP, email tim)"
                  value={state.workCard.tujuan}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      workCard: { ...s.workCard, tujuan: e.target.value },
                    }))
                  }
                />
                <Input
                  placeholder="Siapa pemakainya (saya sendiri / tim / klien)"
                  value={state.workCard.pemakai}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      workCard: { ...s.workCard, pemakai: e.target.value },
                    }))
                  }
                />
                <Textarea
                  rows={3}
                  placeholder="Prompt P8 yang dipakai..."
                  value={state.workCard.prompt}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      workCard: { ...s.workCard, prompt: e.target.value },
                    }))
                  }
                />
                <Textarea
                  rows={3}
                  placeholder="Contoh hasil yang sudah dicek kesesuaiannya dengan teks asli..."
                  value={state.workCard.contohHasil}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      workCard: { ...s.workCard, contohHasil: e.target.value },
                    }))
                  }
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  2. Kartu Ide Usaha &amp; Pemeriksaan Awal (P9 &amp; P11)
                </CardTitle>
                <CardDescription className="text-xs">
                  Latihan berpikir realistis, tanpa janji penghasilan. Semua
                  angka adalah asumsi sampai diuji ke pelanggan nyata.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <Input
                  placeholder="Ide usaha / side project dalam satu kalimat"
                  value={state.businessCard.ide}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      businessCard: { ...s.businessCard, ide: e.target.value },
                    }))
                  }
                />
                <Input
                  placeholder="1. Siapa calon pelanggannya & masalahnya apa?"
                  value={state.businessCard.siapaButuh}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      businessCard: {
                        ...s.businessCard,
                        siapaButuh: e.target.value,
                      },
                    }))
                  }
                />
                <Input
                  placeholder="2. Apa solusi yang ditawarkan & bedanya?"
                  value={state.businessCard.tawaran}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      businessCard: {
                        ...s.businessCard,
                        tawaran: e.target.value,
                      },
                    }))
                  }
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="3. Modal paling kecil untuk uji"
                    value={state.businessCard.modalKecil}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        businessCard: {
                          ...s.businessCard,
                          modalKecil: e.target.value,
                        },
                      }))
                    }
                  />
                  <Input
                    placeholder="4. Dugaan harga & cara bayar"
                    value={state.businessCard.hargaDugaan}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        businessCard: {
                          ...s.businessCard,
                          hargaDugaan: e.target.value,
                        },
                      }))
                    }
                  />
                </div>
                <Input
                  placeholder="5. Risiko terbesar (dari hasil uji P11)"
                  value={state.businessCard.risiko}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      businessCard: {
                        ...s.businessCard,
                        risiko: e.target.value,
                      },
                    }))
                  }
                />

                <div className="pt-2 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Pemeriksaan Awal Wajib
                  </p>
                  {BUSINESS_PRECHECKS.map((chk, idx) => (
                    <label
                      key={idx}
                      className="flex items-start gap-2.5 text-xs cursor-pointer"
                    >
                      <Checkbox
                        checked={state.businessCard.prechecks[idx]}
                        onCheckedChange={(checked) => {
                          const next = [...state.businessCard.prechecks];
                          next[idx] = Boolean(checked);
                          setState((s) => ({
                            ...s,
                            businessCard: {
                              ...s.businessCard,
                              prechecks: next,
                            },
                          }));
                        }}
                        className="mt-0.5"
                      />
                      <span>{chk}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Rencana Uji 7 Hari */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                3. Rencana Uji 7 Hari (P10, maksimal 30 menit per hari)
              </CardTitle>
              <CardDescription className="text-xs">
                Targetnya belajar dan validasi masalah, bukan langsung keluar
                modal besar.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="text-xs font-semibold">Hari 1</label>
                <Textarea
                  rows={3}
                  placeholder="Cek legal/izin/privasi, tulis tawaran 1 kalimat..."
                  value={state.plan7Days.day1}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      plan7Days: { ...s.plan7Days, day1: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="text-xs font-semibold">Hari 2 sampai 4</label>
                <Textarea
                  rows={3}
                  placeholder="Wawancarai 3 sampai 5 calon pelanggan nyata..."
                  value={state.plan7Days.day2to4}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      plan7Days: { ...s.plan7Days, day2to4: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="text-xs font-semibold">Hari 5</label>
                <Textarea
                  rows={3}
                  placeholder="Rangkum respons, keberatan, dan pola..."
                  value={state.plan7Days.day5}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      plan7Days: { ...s.plan7Days, day5: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="text-xs font-semibold">Hari 6 sampai 7</label>
                <Textarea
                  rows={3}
                  placeholder="Putuskan lanjut / ubah / berhenti & tulis pelajaran..."
                  value={state.plan7Days.day6to7}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      plan7Days: { ...s.plan7Days, day6to7: e.target.value },
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Kriteria Lulus & Pendampingan 4 Minggu */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">
                    4. Checklist Kriteria Lulus (5 Poin)
                  </CardTitle>
                  <Badge variant="secondary" className="font-mono">
                    {state.graduationCriteria.filter(Boolean).length}/
                    {GRADUATION_CRITERIA.length}
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Centang setiap target yang sudah Anda selesaikan untuk
                  melengkapi Sertifikat Penyelesaian.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {GRADUATION_CRITERIA.map((item, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm cursor-pointer"
                  >
                    <Checkbox
                      checked={state.graduationCriteria[idx]}
                      onCheckedChange={(checked) => {
                        const next = [...state.graduationCriteria];
                        next[idx] = Boolean(checked);
                        setState((s) => ({ ...s, graduationCriteria: next }));
                      }}
                      className="mt-0.5"
                    />
                    <span
                      className={
                        state.graduationCriteria[idx]
                          ? "text-muted-foreground line-through"
                          : ""
                      }
                    >
                      {item}
                    </span>
                  </label>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  5. Rencana Pendampingan 4 Minggu Pasca Sesi 6
                </CardTitle>
                <CardDescription className="text-xs">
                  Target bertahap bersama Kang Aris di grup alumni Batch 1.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {FOLLOWUP_4_WEEKS.map((w) => (
                  <div
                    key={w.week}
                    className="rounded-lg border border-border/70 bg-muted/35 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-foreground">{w.week}</span>
                      <span className="font-mono text-[10px] text-primary">
                        {w.milestone}
                      </span>
                    </div>
                    <p className="mt-1 text-muted-foreground">{w.target}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
