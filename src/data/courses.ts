export type CourseStatus = "open" | "coming_soon" | "closed";

export interface CoursePackage {
  id: string;
  name: string;
  badge: string;
  description: string;
  originalPrice: string;
  promoPrice: string;
  promoNote: string;
  features: string[];
  ctaLabel: string;
  isRecommended: boolean;
  consumesSeat: boolean;
  isActive: boolean;
}

export interface CourseSyllabusItem {
  title: string;
  summary: string;
}

export interface CourseItem {
  id: string;
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  category: string;
  audience: string;
  status: CourseStatus;
  isFeatured: boolean;
  sortOrder: number;
  startDate: string;
  startDateFull: string;
  format: string;
  platform: string;
  scheduleDetail: string;
  seatTotal: number;
  feeNote: string;
  isOpen: boolean;
  packages: CoursePackage[];
  highlights: string[];
  syllabus: CourseSyllabusItem[];
  showInteractiveDemo: boolean;
  ebookUrl?: string;
  communityWaUrl?: string;
  confirmedCount?: number;
  ebookConfirmedCount?: number;
  pendingCount?: number;
  seatRemaining?: number;
  totalRegistrations?: number;
  source?: "default" | "database" | "fallback";
}

export const DEFAULT_NOTULENSI_PACKAGES: CoursePackage[] = [
  {
    id: "zoom-ebook",
    name: "Kelas Live Zoom + Ebook",
    badge: "Paling Populer",
    description:
      "1 sesi live 120 menit teori dan praktek bersama Kang Aris, akses portal belajar, sertifikat, dan Grup WA Komunitas.",
    originalPrice: "IDR 99K",
    promoPrice: "IDR 49K",
    promoNote: "Hemat 50%",
    features: [
      "1 sesi live intensif via Zoom (120 menit teori dan praktek)",
      "Ebook panduan lengkap notulensi AI dan 11 template prompt siap salin",
      "Akses penuh Portal Belajar (30 soal kuis, simulator, sertifikat)",
      "Akses Grup WA Komunitas untuk diskusi dan tanya jawab",
      "Bisa lewat HP (Jalur A) atau Laptop + AI Agent (Jalur B)",
    ],
    ctaLabel: "Pilih Kelas Zoom + Ebook",
    isRecommended: true,
    consumesSeat: true,
    isActive: true,
  },
  {
    id: "ebook-only",
    name: "Download Ebook Saja",
    badge: "Belajar Mandiri",
    description:
      "Cocok untuk belajar sesuai waktu luang lewat panduan PDF lengkap tanpa sesi Zoom.",
    originalPrice: "IDR 60K",
    promoPrice: "IDR 29K",
    promoNote: "Hemat 51%",
    features: [
      "Ebook panduan lengkap notulensi dan AI praktis (PDF siap unduh)",
      "11 kerangka prompt siap pakai untuk rapat dan dokumen kerja",
      "Daftar periksa 8 poin keamanan data dan cek fakta AI",
      "Bisa dibaca kapan saja di HP maupun laptop",
    ],
    ctaLabel: "Pilih Download Ebook",
    isRecommended: false,
    consumesSeat: false,
    isActive: true,
  },
];

export const DEFAULT_COURSES: CourseItem[] = [
  {
    id: "batch-1-2027",
    slug: "notulensi-agen-ai",
    name: "Batch 1",
    title: "Implementasi Notulensi dengan Agen AI",
    subtitle:
      "Ubah rekaman atau transkrip rapat berantakan menjadi keputusan jelas, tabel penanggung jawab, dan PDF siap kirim dengan standar cek fakta.",
    category: "Kantor & Tim",
    audience: "Karyawan, Admin, Sekretaris, Pengurus Tim",
    status: "open",
    isFeatured: true,
    sortOrder: 1,
    startDate: "5 Januari 2027",
    startDateFull: "Selasa, 5 Januari 2027",
    format: "Full Online",
    platform: "Live via Zoom / Google Meet",
    scheduleDetail: "1 Sesi Intensif (120 Menit Teori & Praktek) + Grup WA Komunitas",
    seatTotal: 30,
    feeNote:
      "Paket Ebook mandiri tidak mengurangi kuota 30 kursi ruang Zoom Batch 1.",
    isOpen: true,
    packages: DEFAULT_NOTULENSI_PACKAGES,
    highlights: [
      "Menyusun notulensi rapat 1 halaman lengkap dengan keputusan dan tabel PIC",
      "Rumus prompt 5 baris agar AI tidak mengarang angka, nama, atau tenggat",
      "Mengolah transkrip panjang di akun chatbot gratis secara bertahap",
      "Pengenalan alur AI Agent opsional untuk pengguna laptop",
      "Checklist 8 poin keamanan data kerja sebelum mengirim hasil ke tim",
    ],
    syllabus: [
      {
        title: "Tahap 1 (15 Menit): Pondasi Aman & Privasi Data",
        summary: "Setup akun AI gratis, aturan privasi rapat, dan cara menyamarkan data sensitif.",
      },
      {
        title: "Tahap 2 (20 Menit): Rumus Prompt 5 Baris",
        summary: "Mengubah teks mentah menjadi ringkasan terarah dengan penanda [PERIKSA].",
      },
      {
        title: "Tahap 3 (25 Menit): Praktek Notulensi Rapat & Cek Fakta",
        summary: "Menyusun daftar keputusan, penanggung jawab, dan cek ulang ke transkrip asli.",
      },
      {
        title: "Tahap 4 (20 Menit): Jalur HP vs Laptop + Agen AI",
        summary: "Memilih alat paling nyaman dan memahami alur kerja Agent AI opsional.",
      },
      {
        title: "Tahap 5 (20 Menit): Dokumen PDF Siap Kirim",
        summary: "Merapikan tata letak laporan rapat dan audit 8 poin kualitas dokumen.",
      },
      {
        title: "Tahap 6 (20 Menit): Uji Alur Kerja & Grup WA Komunitas",
        summary: "Membangun kebiasaan kerja rutin dan diskusi lanjutan di Grup WA Komunitas.",
      },
    ],
    showInteractiveDemo: true,
    confirmedCount: 0,
    ebookConfirmedCount: 0,
    pendingCount: 0,
    seatRemaining: 30,
    source: "default",
  },
  {
    id: "dasar-ai-agent",
    slug: "dasar-ai-agent",
    name: "Batch Awal",
    title: "Pengenalan Dasar AI sampai Setup Agent AI",
    subtitle:
      "Untuk pemula total yang ingin memahami AI dari nol, mahir memberi perintah, hingga memasang Agent AI pertama secara aman di laptop.",
    category: "Pemula & Umum",
    audience: "Pemula, Mahasiswa, Freelancer, Umum",
    status: "coming_soon",
    isFeatured: false,
    sortOrder: 2,
    startDate: "Segera diumumkan",
    startDateFull: "Jadwal Batch 1 segera diumumkan",
    format: "Full Online",
    platform: "Live via Zoom / Google Meet",
    scheduleDetail: "Jadwal & durasi diumumkan saat pendaftaran dibuka",
    seatTotal: 30,
    feeNote:
      "Masuk daftar tunggu untuk mendapatkan info jadwal pertama dan harga awal.",
    isOpen: true,
    packages: [],
    highlights: [
      "Memahami cara kerja chatbot AI tanpa bahasa teknis rumit",
      "Menulis perintah yang jelas agar hasil langsung bisa dipakai",
      "Mengenal perbedaan chatbot biasa dengan AI Agent di laptop",
      "Panduan langkah demi langkah setup Agent AI pertama yang aman",
    ],
    syllabus: [
      {
        title: "Modul 1: Peta Alat AI Gratis",
        summary: "Memilih platform AI sesuai kebutuhan menulis, merangkum, dan riset harian.",
      },
      {
        title: "Modul 2: Kebiasaan Cek Fakta & Privasi",
        summary: "Menghindari jawaban halusinasi serta melindungi data pribadi.",
      },
      {
        title: "Modul 3: Pengenalan AI Agent",
        summary: "Cara Agent membaca file folder kerja dan menjalankan instruksi bertahap.",
      },
      {
        title: "Modul 4: Praktik Setup Agent Pertama",
        summary: "Instalasi, pengujian tugas sederhana, dan batasan keamanan.",
      },
    ],
    showInteractiveDemo: false,
    confirmedCount: 0,
    ebookConfirmedCount: 0,
    pendingCount: 0,
    seatRemaining: 30,
    source: "default",
  },
  {
    id: "ai-asn-profesional",
    slug: "ai-asn-profesional",
    name: "Batch Awal",
    title: "Kelas AI untuk ASN & Profesional",
    subtitle:
      "Bantu penyusunan draf surat dinas, telaah dokumen panjang, rekap laporan berkala, dan etika kerahasiaan data instansi.",
    category: "Kantor & ASN",
    audience: "ASN, Staf Administrasi, Manajer, Profesional",
    status: "coming_soon",
    isFeatured: false,
    sortOrder: 3,
    startDate: "Segera diumumkan",
    startDateFull: "Jadwal Batch 1 segera diumumkan",
    format: "Full Online",
    platform: "Live via Zoom / Google Meet",
    scheduleDetail: "Jadwal & durasi diumumkan saat pendaftaran dibuka",
    seatTotal: 30,
    feeNote:
      "Masuk daftar tunggu untuk mendapatkan info jadwal pertama dan harga awal.",
    isOpen: true,
    packages: [],
    highlights: [
      "Menyusun draf surat resmi, nota dinas, dan ringkasan eksekutif lebih cepat",
      "Menelaah poin penting dari dokumen PDF regulasi atau laporan panjang",
      "Menyamarkan data sensitif dan menjaga kepatuhan privasi instansi",
      "Menyiapkan bahan paparan rapat yang ringkas dan mudah diverifikasi",
    ],
    syllabus: [
      {
        title: "Modul 1: Batas Aman Data Instansi",
        summary: "Apa yang boleh dan dilarang dimasukkan ke layanan AI publik.",
      },
      {
        title: "Modul 2: Administrasi & Surat Resmi",
        summary: "Kerangka prompt draf surat, telaah staf, dan komunikasi formal.",
      },
      {
        title: "Modul 3: Telaah Dokumen Panjang",
        summary: "Merangkum laporan tebal dan membandingkan poin perubahan.",
      },
      {
        title: "Modul 4: Paparan & Pelaporan Berkala",
        summary: "Mengubah catatan kerja menjadi poin presentasi yang terukur.",
      },
    ],
    showInteractiveDemo: false,
    confirmedCount: 0,
    ebookConfirmedCount: 0,
    pendingCount: 0,
    seatRemaining: 30,
    source: "default",
  },
  {
    id: "ai-orang-tua",
    slug: "ai-orang-tua",
    name: "Batch Awal",
    title: "Kelas AI untuk Orang Tua",
    subtitle:
      "Panduan hangat dan praktis bagi ayah serta ibu untuk mendampingi anak belajar kritis, kreatif, dan aman di era AI.",
    category: "Keluarga",
    audience: "Orang Tua, Wali Murid, Pendidik Rumah",
    status: "coming_soon",
    isFeatured: false,
    sortOrder: 4,
    startDate: "Segera diumumkan",
    startDateFull: "Jadwal Batch 1 segera diumumkan",
    format: "Full Online",
    platform: "Live via Zoom / Google Meet",
    scheduleDetail: "Jadwal & durasi diumumkan saat pendaftaran dibuka",
    seatTotal: 30,
    feeNote:
      "Masuk daftar tunggu untuk mendapatkan info jadwal pertama dan harga awal.",
    isOpen: true,
    packages: [],
    highlights: [
      "Cara sederhana menjelaskan batas dan cara kerja AI kepada anak",
      "Membuat latihan soal, kuis, dan cerita edukatif sesuai usia",
      "Menyusun kesepakatan layar, privasi, dan etika tugas sekolah di rumah",
      "Mengenali tanda anak mulai terlalu bergantung pada jawaban AI",
    ],
    syllabus: [
      {
        title: "Modul 1: Mengenal AI dengan Tenang",
        summary: "Apa yang benar-benar membantu anak dan mana yang perlu diawasi.",
      },
      {
        title: "Modul 2: Teman Belajar Kreatif",
        summary: "Prompt praktis untuk menemani anak memahami pelajaran tanpa menyontek.",
      },
      {
        title: "Modul 3: Kesepakatan Rumah & Privasi",
        summary: "Melindungi identitas anak dan membangun kebiasaan berpikir kritis.",
      },
    ],
    showInteractiveDemo: false,
    confirmedCount: 0,
    ebookConfirmedCount: 0,
    pendingCount: 0,
    seatRemaining: 30,
    source: "default",
  },
  {
    id: "editing-video-tanpa-komputer-canggih",
    slug: "editing-video-tanpa-komputer-canggih",
    name: "Batch Awal",
    title: "Kelas Editing Video Tanpa Komputer Canggih",
    subtitle:
      "Belajar merakit, memotong, memberi subtitle, dan merapikan video siap tayang cukup lewat HP, browser, atau laptop standar dengan bantuan alur AI.",
    category: "Konten & Kreator",
    audience: "Kreator Pemula, UMKM, Guru, Admin Sosmed",
    status: "coming_soon",
    isFeatured: false,
    sortOrder: 5,
    startDate: "Segera diumumkan",
    startDateFull: "Jadwal Batch 1 segera diumumkan",
    format: "Full Online",
    platform: "Live via Zoom / Google Meet",
    scheduleDetail: "Jadwal dan durasi diumumkan saat pendaftaran dibuka",
    seatTotal: 30,
    feeNote:
      "Masuk daftar tunggu untuk mendapatkan info jadwal pertama dan harga awal.",
    isOpen: true,
    packages: [],
    highlights: [
      "Menyusun alur naskah singkat dan hook video yang jelas sebelum merekam",
      "Memotong dan merapikan klip di HP atau browser ringan tanpa PC spek tinggi",
      "Membuat subtitle otomatis yang rapi, akurat, dan mudah dibaca di layar HP",
      "Alur ekspor cepat siap unggah ke Reels, TikTok, dan YouTube Shorts",
    ],
    syllabus: [
      {
        title: "Modul 1: Persiapan Materi & Naskah Singkat",
        summary: "Menentukan tujuan video, struktur pembuka, dan pengambilan klip yang bersih.",
      },
      {
        title: "Modul 2: Edit & Potong Klip di Perangkat Standar",
        summary: "Teknik merangkai klip, pacing, dan transisi rapi lewat HP atau browser.",
      },
      {
        title: "Modul 3: Subtitle Otomatis & Audio Jernih",
        summary: "Menghasilkan teks subtitle cepat dan merapikan suara tanpa software berat.",
      },
      {
        title: "Modul 4: Paket Ekspor Siap Tayang",
        summary: "Menyesuaikan rasio layar, ukuran file, dan checklist kualitas sebelum unggah.",
      },
    ],
    showInteractiveDemo: false,
    confirmedCount: 0,
    ebookConfirmedCount: 0,
    pendingCount: 0,
    seatRemaining: 30,
    source: "default",
  },
];

export function getFeaturedDefaultCourse(): CourseItem {
  return DEFAULT_COURSES.find((c) => c.isFeatured) ?? DEFAULT_COURSES[0];
}

export function getDefaultCourseBySlug(slug: string): CourseItem | undefined {
  return DEFAULT_COURSES.find((c) => c.slug === slug);
}

export function getStartingPriceInfo(course: CourseItem): {
  promoPrice: string;
  originalPrice: string;
} | null {
  const activePackages = course.packages.filter((p) => p.isActive);
  if (activePackages.length === 0) return null;
  // Pick the package with lowest numeric price hint, else last active
  const sorted = [...activePackages].sort((a, b) => {
    const numA = Number(a.promoPrice.replace(/\D/g, "")) || Number.MAX_SAFE_INTEGER;
    const numB = Number(b.promoPrice.replace(/\D/g, "")) || Number.MAX_SAFE_INTEGER;
    return numA - numB;
  });
  return {
    promoPrice: sorted[0].promoPrice,
    originalPrice: sorted[0].originalPrice,
  };
}
