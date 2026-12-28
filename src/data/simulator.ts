export interface SimulatorAnnotation {
  type: "risk" | "safe";
  label: string;
  detail: string;
  highlightSnippet: string;
}

export interface SimulatorScenario {
  id: string;
  tabLabel: string;
  contextTitle: string;
  basicPrompt: string;
  basicOutput: string;
  basicAnnotations: SimulatorAnnotation[];
  structuredPrompt: string;
  structuredOutput: string;
  structuredAnnotations: SimulatorAnnotation[];
}

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: "rapat",
    tabLabel: "Notulensi Rapat",
    contextTitle: "Mengubah transkrip rapat 40 menit menjadi catatan tim",
    basicPrompt: "Tolong ringkas transkrip rapat ini supaya rapi.",
    basicOutput: `Ringkasan Rapat Tim:
Pada rapat kali ini, pembicara menjelaskan bahwa penjualan naik 35% bulan lalu dan tim sepakat meluncurkan produk baru tanggal 15 Februari dipimpin oleh Pak Budi. Semua anggota setuju untuk menambah anggaran iklan sebesar Rp 50 juta agar target kuartal pertama tercapai dengan optimal.`,
    basicAnnotations: [
      {
        type: "risk",
        label: "Angka dikarang (Halusinasi)",
        detail:
          'Di transkrip tidak pernah ada angka "Rp 50 juta". AI menebak nominal supaya kalimat terdengar meyakinkan.',
        highlightSnippet: "Rp 50 juta",
      },
      {
        type: "risk",
        label: "Tanggal dan PIC tertukar",
        detail:
          "Tanggal rilis dan penanggung jawab tercampur karena perintah tidak meminta AI menandai bagian yang samar.",
        highlightSnippet: "tanggal 15 Februari dipimpin oleh Pak Budi",
      },
      {
        type: "risk",
        label: "Belum siap dikirim ke tim",
        detail:
          "Hasilnya hanya satu paragraf panjang tanpa daftar keputusan atau pembagian tugas.",
        highlightSnippet: "target kuartal pertama tercapai dengan optimal",
      },
    ],
    structuredPrompt: `KONTEKS : Saya menyusun notulensi rapat internal untuk tim operasional. Teks di bawah adalah transkrip otomatis, mungkin ada salah dengar nama atau angka.
TUJUAN  : Buat notulensi rapat 1 halaman yang siap dibagikan.
BATASAN : Bahasa Indonesia ringkas dan lugas. Jangan mengarang angka, tanggal, atau nama PIC. Jika ada bagian meragukan atau tidak disebut di transkrip, beri tanda [PERIKSA].
HASIL AKHIR: Ringkasan singkat (2 kalimat), daftar keputusan, tabel tindak lanjut (Tugas, PIC, Tenggat), dan daftar hal yang perlu diperiksa.`,
    structuredOutput: `NOTULENSI RAPAT EVALUASI DAN RENCANA PELUNCURAN
Ringkasan: Tim mengevaluasi performa pemesanan bulan lalu dan sepakat memperbaiki alur formulir HP sebelum menambah promosi.

Keputusan Utama:
1. Prioritaskan perbaikan formulir pemesanan sebelum menambah biaya iklan.
2. Uji coba paket baru ke 20 pelanggan lama terlebih dahulu.

Tindak Lanjut:
- Rapikan halaman pemesanan | PIC: Rina | Tenggat: [PERIKSA: tanggal belum disebut]
- Siapkan daftar 20 pelanggan uji | PIC: [PERIKSA: transkrip menulis "Deni/Dedi"] | Tenggat: Jumat pekan ini

Perlu Dicek Sebelum Dibagikan:
- [PERIKSA] Persentase kenaikan bulan lalu di menit 12:40 (cek laporan kas asli).`,
    structuredAnnotations: [
      {
        type: "safe",
        label: "Tidak ada angka karangan",
        detail:
          "Bagian yang belum jelas langsung diberi tanda [PERIKSA], jadi Anda tahu persis bagian mana yang harus dicek.",
        highlightSnippet: "[PERIKSA: tanggal belum disebut]",
      },
      {
        type: "safe",
        label: "Langsung jadi daftar tugas",
        detail:
          "Keputusan rapat dan tugas per orang terpisah rapi sehingga mudah dibagikan ke grup kerja.",
        highlightSnippet: "PIC: Rina",
      },
      {
        type: "safe",
        label: "Titik verifikasi terkumpul di bawah",
        detail:
          "Anda cukup mencocokkan dua titik [PERIKSA] ke catatan asli sebelum ekspor PDF.",
        highlightSnippet: "cek laporan kas asli",
      },
    ],
  },
  {
    id: "email",
    tabLabel: "Email Klien",
    contextTitle: "Menulis pesan follow-up penawaran agar terasa wajar",
    basicPrompt: "Buatkan email follow up penawaran jasa desain ke klien.",
    basicOutput: `Subjek: Menindaklanjuti Proposal Luar Biasa Kami untuk Transformasi Digital Anda

Yang Terhormat Bapak/Ibu,
Semoga email ini menemui Anda dalam keadaan sehat walafiat dan penuh kesuksesan. Di era digital yang berkembang pesat saat ini, sinergi yang holistik sangat diperlukan. Kami ingin menindaklanjuti proposal yang telah kami kirimkan dan berharap dapat menjalin kerja sama yang saling menguntungkan...`,
    basicAnnotations: [
      {
        type: "risk",
        label: "Terasa jelas tulisan robot",
        detail:
          'Frasa terjemahan kaku seperti "Semoga email ini menemui Anda" dan "sinergi yang holistik" membuat pembaca langsung malas melanjutkan.',
        highlightSnippet: "Semoga email ini menemui Anda",
      },
      {
        type: "risk",
        label: "Kosong konteks dan tanpa ajakan jelas",
        detail:
          "Tidak menyebut nama klien, proposal apa yang dikirim, atau langkah balasan paling mudah.",
        highlightSnippet: "sinergi yang holistik sangat diperlukan",
      },
    ],
    structuredPrompt: `KONTEKS : Saya freelancer desain. 4 hari lalu saya mengirim proposal perbaikan landing page ke Bu Sinta (pemilik brand kopi lokal). Belum ada balasan.
TUJUAN  : Tulis pesan follow-up singkat yang sopan dan hangat.
BATASAN : Maksimal 90 kata. Bahasa Indonesia santai dan profesional. Hindari kalimat klise seperti "semoga pesan ini menemui Anda".
HASIL AKHIR: 1 subjek singkat + 3 paragraf pendek dengan 1 pertanyaan penutup yang mudah dijawab.`,
    structuredOutput: `Subjek: Kelanjutan rencana perbaikan web Kopi Senja

Halo Bu Sinta, semoga pekan ini berjalan lancar.

Saya izin menanyakan kabar proposal perbaikan landing page yang saya kirim Selasa lalu. Jika ada bagian ruang lingkup atau perkiraan waktu yang perlu disesuaikan dengan jadwal rilis bulan depan, saya siap bantu merapikan.

Apakah Bu Sinta ada waktu 15 menit Kamis atau Jumat ini untuk obrolan singkat, atau lebih nyaman diskusi lewat WhatsApp dulu?

Terima kasih,
Raka`,
    structuredAnnotations: [
      {
        type: "safe",
        label: "Mengalir seperti pesan manusia",
        detail:
          "Bebas kalimat klise AI, langsung menyebut konteks Selasa lalu, dan menghargai waktu klien.",
        highlightSnippet: "proposal perbaikan landing page yang saya kirim Selasa lalu",
      },
      {
        type: "safe",
        label: "Mudah dibalas oleh penerima",
        detail:
          "Pertanyaan penutup memberi dua pilihan jelas sehingga klien cukup menjawab singkat.",
        highlightSnippet: "Kamis atau Jumat ini untuk obrolan singkat, atau lebih nyaman diskusi lewat WhatsApp dulu?",
      },
    ],
  },
  {
    id: "bisnis",
    tabLabel: "Uji Ide Usaha",
    contextTitle: "Menguji ide jasa rapikan catatan penjualan UMKM",
    basicPrompt: "Saya mau buka jasa bikin laporan keuangan UMKM pakai AI. Bagus gak?",
    basicOutput: `Ide yang sangat brilian dan potensial! Pasar UMKM di Indonesia sangat besar (lebih dari 60 juta UMKM). Dengan bantuan AI, Anda bisa bekerja 10x lebih cepat dan meraih omzet puluhan juta per bulan. Langkah selanjutnya: segera buat logo, website, akun Instagram, dan jalankan iklan berbayar!`,
    basicAnnotations: [
      {
        type: "risk",
        label: "AI terlalu memuji (Yes-Man Bias)",
        detail:
          "AI cenderung menyenangkan penanya dan melewati risiko besar seperti kepercayaan pemilik usaha terhadap data kasnya.",
        highlightSnippet: "meraih omzet puluhan juta per bulan",
      },
      {
        type: "risk",
        label: "Saran boros modal sejak hari pertama",
        detail:
          "Menyuruh bikin website dan pasang iklan sebelum ada satu pun calon klien yang benar-benar mau bayar.",
        highlightSnippet: "segera buat logo, website, akun Instagram, dan jalankan iklan berbayar",
      },
    ],
    structuredPrompt: `KONTEKS : Saya ingin menguji ide jasa merapikan catatan penjualan mingguan untuk pemilik kedai/UMKM.
TUJUAN  : Berperanlah sebagai rekan yang jujur untuk mencari titik rawan kegagalan ide ini.
BATASAN : Jangan memuji. Jangan menjanjikan angka omzet. Fokus pada risiko nyata, privasi data pelanggan, dan cara uji coba tanpa modal besar.
HASIL AKHIR: 5 alasan paling mungkin ide ini gagal + 1 langkah uji 7 hari tanpa keluar biaya iklan.`,
    structuredOutput: `5 Alasan Paling Mungkin Ide Ini Gagal:
1. Pemilik UMKM ragu menyerahkan catatan omzet asli ke orang luar karena faktor kepercayaan dan privasi.
2. Data awal mereka berupa nota kertas atau chat berantakan, bukan file rapi.
3. Salah hitung akibat halusinasi AI bisa langsung merusak reputasi di klien pertama.
4. Harga jasa terasa mahal kalau manfaatnya belum kelihatan di arus kas harian mereka.
5. Ketergantungan pada satu aplikasi membuat kerjaan macet saat layanan gangguan.

Uji Coba 7 Hari (Modal Rp 0):
- Hari 1-3: Ngobrol dengan 3 pemilik kedai yang Anda kenal; tanyakan bagian pencatatan mana yang paling bikin pusing (jangan langsung jualan).
- Hari 4-6: Tawarkan merapikan catatan 1 minggu secara gratis dengan menyamarkan nama dan rekening sebelum masuk AI, lalu cek ulang angkanya di spreadsheet.
- Hari 7: Tanyakan jujur, kalau bulan depan berbayar, berapa kisaran harga yang wajar menurut mereka?`,
    structuredAnnotations: [
      {
        type: "safe",
        label: "Mencegah modal hangus di awal",
        detail:
          "Fokus mengecek apakah masalahnya benar-benar ada ke 3 pemilik kedai dulu tanpa keluar biaya iklan.",
        highlightSnippet: "Ngobrol dengan 3 pemilik kedai yang Anda kenal",
      },
      {
        type: "safe",
        label: "Menjaga privasi dan akurasi angka",
        detail:
          "Mengingatkan penyamaran data sensitif dan pengecekan ulang manual di spreadsheet.",
        highlightSnippet: "menyamarkan nama dan rekening sebelum masuk AI",
      },
    ],
  },
];

export interface PathQuestion {
  id: string;
  question: string;
  options: {
    value: string;
    label: string;
    hint: string;
    scoreB: number;
  }[];
}

export const PATH_FINDER_QUESTIONS: PathQuestion[] = [
  {
    id: "device",
    question: "Perangkat apa yang paling sering Anda pakai sehari-hari?",
    options: [
      {
        value: "hp-only",
        label: "Hanya HP (Android atau iPhone)",
        hint: "Praktis dibuka di mana saja tanpa perlu instalasi rumit",
        scoreB: 0,
      },
      {
        value: "hp-and-basic-laptop",
        label: "HP dan laptop standar (browsing dan dokumen)",
        hint: "Sesekali buka laptop saat mengetik atau merapikan file",
        scoreB: 1,
      },
      {
        value: "laptop-daily",
        label: "Laptop setiap hari (RAM 8 GB ke atas)",
        hint: "Rutin mengolah banyak dokumen, folder, atau tugas kerja",
        scoreB: 2,
      },
    ],
  },
  {
    id: "comfort",
    question: "Seberapa nyaman Anda mencoba memasang alat baru di komputer?",
    options: [
      {
        value: "browser-only",
        label: "Lebih suka langsung pakai lewat aplikasi atau browser",
        hint: "Tanpa layar terminal atau pengaturan teknis tambahan",
        scoreB: 0,
      },
      {
        value: "curious",
        label: "Mau mencoba pelan-pelan kalau ada panduan langkahnya",
        hint: "Penasaran melihat AI bekerja langsung di folder laptop",
        scoreB: 1,
      },
      {
        value: "ready-agent",
        label: "Siap praktik AI Agent di laptop (CLI atau Aplikasi)",
        hint: "Ingin mengotomatiskan pembuatan dokumen rutin",
        scoreB: 2,
      },
    ],
  },
  {
    id: "goal",
    question: "Apa target utama Anda setelah mengikuti sesi 120 menit ini?",
    options: [
      {
        value: "daily-assistant",
        label: "Cepat merangkum rapat, menulis email rapi, dan belajar lebih terarah",
        hint: "Cukup memakai ChatGPT, Claude, atau Gemini di HP atau browser",
        scoreB: 0,
      },
      {
        value: "side-business",
        label: "Menyusun dan menguji ide usaha sampingan secara realistis",
        hint: "Fokus ke prompt terstruktur, cek risiko, dan uji lapangan 7 hari",
        scoreB: 1,
      },
      {
        value: "automation",
        label: "Membangun alur kerja otomatis dengan AI Agent dan berkas SOP (Skill)",
        hint: "Mengelola banyak transkrip atau dokumen kerja dengan standar konsisten",
        scoreB: 2,
      },
    ],
  },
];
