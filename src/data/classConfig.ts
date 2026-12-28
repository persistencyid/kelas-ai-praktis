export interface ClassFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CLASS_CONFIG = {
  brandName: "persistencyID",
  brandTagline: "Platform Pemesanan Kelas AI Bersama Kang Aris",
  batchName: "Batch 1, Pendaftaran Dibuka",
  startDate: "5 Januari 2027",
  startDateFull: "Selasa, 5 Januari 2027",
  format: "Full Online",
  platform: "Live via Zoom / Google Meet",
  scheduleDetail: "1 Sesi Intensif (120 Menit Teori & Praktek) + Grup WA Komunitas",
  seatTotal: 30,
  seatRemaining: 30,
  feeLabel: "Mulai IDR 29K (Promo dari 60K)",
  feeNote:
    "Pilih paket Kelas Live Zoom + Ebook (IDR 49K) atau Download Ebook Saja (IDR 29K). Konfirmasi cepat lewat WhatsApp Kang Aris.",
  whatsappNumber: "6281216837699",
  whatsappDisplay: "0812-1683-7699",
  instructor: {
    name: "Kang Aris",
    initials: "KA",
    role: "Praktisi dan Mentor Alur Kerja AI",
    bio: "Kang Aris membantu pemula, pekerja kantoran, dan pemilik usaha memakai AI sebagai alat bantu kerja harian yang rapi dan bisa diperiksa faktanya.",
    highlights: [
      "Penjelasan memakai bahasa sehari-hari, tanpa istilah teknis yang rumit",
      "Setiap sesi melatih verifikasi fakta dan kebiasaan menjaga privasi data",
      "Berpengalaman menyusun alur dokumen, otomasi AI Agent, dan uji ide produk",
    ],
  },
  // SHA-256 hash of facilitator PIN ("12345678")
  facilitatorPinHash:
    "ef797c8118f02dfb649607dd5d3f8c7623048c9c063d532cc95c5ed7a898a64f",
  principles: [
    "AI itu asisten yang cepat, bukan pengambil keputusan akhir.",
    "Fakta penting tetap dicek manusia: angka, nama, tanggal, kutipan, dan sumbernya.",
    "Jangan pernah menempel password, OTP, KTP, atau data rahasia klien ke AI publik.",
  ],
  classFaqs: [
    {
      id: "faq-1",
      question: "Saya pemula total dan merasa gaptek, apakah bisa mengikuti kelas ini?",
      answer:
        "Bisa. Kita mulai dari nol dengan bahasa sehari-hari. Di Sesi 1 Anda dibimbing menyiapkan akun gratis, mengatur privasi, sampai menyalin teks panjang dengan rapi tanpa perlu coding.",
    },
    {
      id: "faq-2",
      question: "Apakah harus punya laptop spek tinggi, atau cukup pakai HP?",
      answer:
        "Cukup pakai HP Anda sudah bisa mengikuti seluruh materi 120 menit sampai selesai lewat Jalur A. Bagi yang memakai laptop dan ingin mencoba AI Agent untuk mengolah file otomatis, ada Jalur B opsional.",
    },
    {
      id: "faq-3",
      question: "Apakah peserta wajib berlangganan ChatGPT, Claude, atau Gemini berbayar?",
      answer:
        "Tidak wajib. Semua praktik bisa dikerjakan memakai akun gratis. Anda juga akan belajar teknik mengirim transkrip panjang secara bertahap agar nyaman di paket gratis.",
    },
    {
      id: "faq-4",
      question: "Kapan Batch 1 dimulai dan bagaimana format pertemuannya?",
      answer:
        "Batch 1 dimulai Selasa, 5 Januari 2027 secara Full Online lewat Zoom atau Google Meet. Formatnya 1 sesi intensif selama 120 menit (teori ringkas dan praktek langsung), ditambah akses Grup WA Komunitas untuk diskusi lanjutan.",
    },
    {
      id: "faq-5",
      question: "Kalau saya berhalangan hadir di salah satu sesi live, bagaimana?",
      answer:
        "Anda tetap bisa mengakses portal belajar di web ini kapan saja dan bertanya di Grup WA Komunitas. Di dalamnya sudah ada 6 tahap materi, kuis 5 soal per tahap, 11 template prompt, dan ruang praktik mandiri.",
    },
    {
      id: "faq-6",
      question: "Apakah aman memakai AI untuk pekerjaan kantor atau data usaha?",
      answer:
        "Aman jika Anda tahu batasannya. Sejak Sesi 1 kita mempraktikkan 5 aturan aman, cara mematikan opsi pelatihan model di pengaturan privasi, dan cara menyamarkan data sensitif sebelum diproses AI.",
    },
    {
      id: "faq-7",
      question: "Apakah di Sesi 6 ada jaminan langsung dapat penghasilan dari AI?",
      answer:
        "Tidak ada janji penghasilan instan. Sesi 6 melatih Anda berpikir realistis: menyusun kartu ide, mencari 5 risiko kegagalan lebih awal, lalu mengujinya selama 7 hari bermodal minimal ke calon pelanggan nyata.",
    },
    {
      id: "faq-8",
      question: "Apa syarat lulus dan bagaimana cara mendapat sertifikatnya?",
      answer:
        "Peserta menyelesaikan satu dokumen atau notulensi rapi menjadi PDF, mengecek minimal 3 fakta ke sumber asli, mengisi daftar periksa 8 poin, serta membuat satu kartu produktivitas dan satu rencana uji ide. Sertifikat bisa langsung diunduh di Portal Belajar.",
    },
  ] as ClassFaqItem[],
};

export async function verifyFacilitatorPin(input: string): Promise<boolean> {
  const trimmed = input.trim();
  if (!trimmed) return false;

  if (typeof window !== "undefined" && window.crypto?.subtle) {
    try {
      const encoded = new TextEncoder().encode(trimmed);
      const digest = await window.crypto.subtle.digest("SHA-256", encoded);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      return hex === CLASS_CONFIG.facilitatorPinHash;
    } catch {
      // Fallback below if Web Crypto is unavailable
    }
  }

  let hash = 0;
  for (let i = 0; i < trimmed.length; i += 1) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) >>> 0;
  }
  return hash === 3849661708;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${CLASS_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}
