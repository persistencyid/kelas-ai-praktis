export interface SessionItem {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  duration: string;
  outcomes: string[];
  keyPoints: { title: string; description: string }[];
  practiceSummary: string;
  facilitatorNotes: {
    script: string;
    demo: string;
    faq: { q: string; a: string }[];
  };
}

export interface PromptItem {
  id: string;
  code: string;
  title: string;
  session: string;
  prompt: string;
  checkResult: string;
}

export interface GlossaryItem {
  term: string;
  meaning: string;
  analogy: string;
}

export interface DownloadResource {
  id: string;
  title: string;
  description: string;
  category: "utama" | "latihan" | "panduan" | "narasumber";
  fileType: "MD" | "TXT";
  filename: string;
  content: string;
}

export const THREE_GOLDEN_RULES = [
  "AI itu asisten yang cepat, bukan pengambil keputusan akhir.",
  "Fakta penting tetap dicek manusia: angka, nama, tanggal, kutipan, dan sumbernya.",
  "Jangan masukkan password, OTP, atau data rahasia kantor dan klien ke AI.",
];

export const FIVE_SAFE_RULES = [
  "Jangan masukkan kata sandi, PIN, OTP, nomor rekening, atau kunci API ke AI.",
  "Jangan unggah data pribadi (KTP, kontak klien, laporan rahasia kantor) ke AI publik.",
  "Matikan setelan pelatihan data (Improve model atau Aktivitas) di pengaturan privasi chatbot.",
  "Simpan hasil penting ke Catatan HP, Notion, atau Google Docs; jangan andalkan riwayat chat.",
  "AI bisa berhalusinasi dengan nada yakin; semua angka, fakta, dan keputusan penting wajib dicek manusia.",
];

export const PRACTICE_TEXT_SHORT = `Dalam diskusi evaluasi produk bulan lalu, tim menyepakati bahwa masalah utama pelanggan bukan pada harga, melainkan pada formulir pemesanan yang terlalu panjang di layar HP. Dari 120 pengunjung yang membuka halaman pendaftaran pada minggu kedua, hanya 28 orang yang menyelesaikan pengisian sampai akhir. Sebagian besar berhenti di kolom unggah dokumen. Karena itu, Rina mengusulkan agar formulir dipangkas menjadi 4 kolom utama saja dan proses konfirmasi diarahkan langsung ke WhatsApp. Uji coba versi ringkas akan dijalankan selama 7 hari dimulai Senin depan sebelum tim memutuskan apakah perlu menambah anggaran promosi.`;

export const PRACTICE_TEXT_LONG = `TRANSKRIP MENTAH WEBINAR DAN RAPAT PRODUKTIVITAS TIM (CONTOH LATIHAN SESI 2 DAN 3)

oke selamat malam semuanya terima kasih sudah meluangkan waktu malam ini kita mau bahas dua hal besar pertama evaluasi kerja tim selama kuartal kemarin dan kedua gimana kita mulai memakai alat bantu AI supaya kerjaan rutin seperti merangkum rapat bikin draf email dan laporan mingguan tidak lagi makan waktu sampai larut malam

jadi begini data dari bagian operasional yang kemarin dikirim sama mbak Dini menunjukkan rata-rata tiap staf menghabiskan sekitar empat sampai enam jam per minggu cuma buat merapikan catatan rapat dan menulis ulang poin tindak lanjut padahal kalau polanya kita rapikan sebenarnya waktu itu bisa dipangkas jadi kurang dari satu jam nah yang sering kejadian kemarin beberapa teman sudah coba pakai ChatGPT tapi hasilnya malah bikin bingung karena promptnya terlalu pendek misalnya cuma nulis tolong ringkas ini akibatnya banyak nama proyek ketukar dan ada dua angka target yang ternyata beda dari catatan keuangan asli

oleh karena itu mulai bulan depan kita sepakat pakai tiga aturan main sederhana di tim aturan pertama jangan pernah tempel data pribadi pelanggan nomor KTP rekening atau kontrak rahasia ke chatbot gratisan kalau mau merapikan pola surat cukup ganti nama dan angkanya dengan contoh samaran dulu misalnya Klien A atau nominal X aturan kedua setiap kali bikin ringkasan rapat atau webinar wajib pakai kerangka perintah yang jelas sebutkan konteksnya siapa pembacanya apa batasannya dan bentuk hasil akhirnya mau poin atau tabel aturan ketiga semua angka tanggal dan nama penanggung jawab wajib dicek ulang sebelum dokumen dikirim ke grup besar kalau dari transkripnya terdengar samar tulis saja tanda periksa biar tidak ada yang salah paham

nah lanjut ke agenda kedua soal rencana uji coba layanan konsultasi singkat untuk pelanggan UMKM kita kemarin kan ada usulan dari mas Bagus untuk buka paket pendampingan admin toko online berbasis AI nah ingat prinsip kita jangan langsung bikin website mahal atau keluar biaya iklan dulu kita uji kecil dulu tujuh hari pertama mulai minggu depan mas Bagus sama tim cukup ngobrol dengan lima pemilik usaha yang sudah kita kenal tanya bagian kerjaan admin apa yang paling sering bikin keteteran apakah balas chat apakah rekap pesanan atau bikin deskripsi produk catat semua keluhannya secara jujur tanpa memaksa jualan dulu

kalau nanti dari lima orang itu minimal tiga orang bilang mereka butuh banget dan bersedia mencoba prototipe sederhana baru kita rancang paket ujinya dengan harga percobaan sementara untuk urusan legalitas kerja sama dan ketentuan privasi data pelanggan nanti kita konsultasikan dulu ke bagian hukum atau konsultan terkait sebelum layanan dibuka untuk umum jadi bukan mengandalkan tebakan AI

ringkasnya untuk pekan ini ada tiga tindak lanjut utama pertama semua anggota tim cek pengaturan privasi di akun chatbot masing-masing dan matikan opsi pelatihan data paling lambat hari Rabu kedua mbak Dini menyiapkan satu contoh template notulensi baku yang bisa dipakai bareng-bareng di Google Docs ketiga mas Bagus menyusun lima pertanyaan wawancara untuk lima pemilik UMKM tadi lalu kita evaluasi hasilnya di rapat hari Jumat depan jam tujuh malam terima kasih banyak teman-teman selamat beristirahat`;

export const SESSIONS: SessionItem[] = [
  {
    id: "sesi-1",
    number: 1,
    title: "Kenalan dengan AI",
    subtitle: "Akun siap, privasi aman, jurus salin-tempel HP, dan ringkas teks pendek",
    duration: "90 menit",
    outcomes: [
      "Punya akun chatbot (ChatGPT, Claude, atau Gemini) dengan pengaturan privasi yang aman",
      "Paham beda Chatbot, AI Generatif, dan AI Agent dalam bahasa sehari-hari",
      "Lancar salin-tempel teks panjang di HP tanpa format berantakan",
      "Hafal 5 aturan aman memakai AI dan berhasil meringkas teks latihan P1",
    ],
    keyPoints: [
      {
        title: "Tiga Jenis AI yang Sering Ditemui",
        description:
          "Chatbot (teman diskusi di layar), AI Generatif (pembuat tulisan, gambar, suara, video), dan AI Agent (asisten yang mengeksekusi langkah kerja langsung di komputer).",
      },
      {
        title: "Kenapa AI Bisa Halusinasi",
        description:
          "AI menebak kata berikutnya dari pola bacaan. Ia bisa mengarang angka, nama, atau rujukan dengan nada sangat yakin tanpa sadar bahwa jawabannya keliru.",
      },
      {
        title: "Kunci Privasi Sejak Hari Pertama",
        description:
          "Matikan opsi pelatihan data (ChatGPT: Data Controls, Claude: Help improve Claude, Gemini: Aktivitas) dan jangan kirim data sensitif kantor atau pribadi.",
      },
    ],
    practiceSummary:
      "Centang 5 aturan aman, lalu salin Prompt P1 bersama Teks Latihan Singkat ke chatbot Anda dan periksa apakah seluruh 5 poin ringkasannya sesuai fakta asli.",
    facilitatorNotes: {
      script:
        "Hari ini kita tidak belajar membuat robot atau coding rumit. Kita belajar memakai asisten digital yang sangat cepat membaca, tetapi tetap butuh arahan dan pengecekan manusia.",
      demo:
        "Demo langsung (5 menit): tanyakan fakta spesifik yang jarang populer (misalnya nomor peraturan daerah lama atau statistik kota tertentu) ke chatbot, lalu tunjukkan bagaimana AI bisa menjawab percaya diri namun meleset saat dicek ke sumber resmi.",
      faq: [
        {
          q: "Apakah AI akan menggantikan pekerjaan saya?",
          a: "AI menggantikan tugas berulang, bukan tanggung jawab manusia. Orang yang mampu mengarahkan dan memeriksa hasil AI justru makin dibutuhkan.",
        },
        {
          q: "Harus pakai akun berbayar?",
          a: "Tidak. Mulai dari paket gratis dulu sampai kebiasaan kerja dan alur prompt Anda terbentuk.",
        },
      ],
    },
  },
  {
    id: "sesi-2",
    number: 2,
    title: "Rumus Prompt 5 Baris",
    subtitle: "Memberi perintah yang jelas plus satu putaran perbaikan (iterasi)",
    duration: "90 menit",
    outcomes: [
      "Mampu menulis perintah kerja memakai Rumus 5 Baris (Konteks, Tujuan, Batasan, Contoh, Hasil Akhir)",
      "Mengubah transkrip rapat mentah menjadi ringkasan 1 halaman siap baca (Prompt P3)",
      "Terampil melakukan 1 putaran perbaikan agar tulisan terasa wajar, tidak kaku seperti robot",
    ],
    keyPoints: [
      {
        title: "Rumus 5 Baris (4 Wajib, 1 Opsional)",
        description:
          "KONTEKS, TUJUAN, BATASAN, dan HASIL AKHIR wajib diisi. Baris CONTOH opsional, tetapi sangat membantu ketika Anda ingin meniru gaya tulisan tertentu.",
      },
      {
        title: "Putaran Perbaikan (Iterasi)",
        description:
          "Anggap jawaban pertama AI sebagai draf awal. Beri koreksi spesifik ('persingkat jadi 100 kata', 'buang kalimat klise', 'ubah jadi tabel') sampai pas.",
      },
      {
        title: "Gaya Dokumen Profesional",
        description:
          "Biasakan meminta gaya tulisan lugas dan langsung ke inti, tanpa basa-basi lisan atau kalimat klise terjemahan.",
      },
    ],
    practiceSummary:
      "Rakit perintah sendiri di Prompt Builder Rumus 5 Baris, lalu uji Prompt P3 pada Teks Latihan Rapat untuk menghasilkan ringkasan 1 halaman.",
    facilitatorNotes: {
      script:
        "Kalau Anda menyuruh rekan kerja 'tolong urus ini' tanpa konteks, hasilnya pasti meleset. AI bekerja dengan cara yang sama: makin jelas perintahnya, makin dekat hasilnya.",
      demo:
        "Bandingkan di layar: satu teks rapat yang sama diberi prompt 1 kalimat ('ringkas ini') lalu dibandingkan dengan Rumus 5 Baris. Ajak peserta menemukan 2 detail yang meleset (angka dan nama PIC).",
      faq: [
        {
          q: "Apakah setiap kali chat harus selalu tulis 5 baris lengkap?",
          a: "Untuk tugas penting seperti notulensi, email klien, atau analisis dokumen: ya. Untuk tanya singkat sehari-hari cukup 2 sampai 3 baris yang jelas.",
        },
      ],
    },
  },
  {
    id: "sesi-3",
    number: 3,
    title: "Notulensi & Cek Fakta",
    subtitle: "Olah transkrip panjang dan tabel fakta atau angka wajib cek",
    duration: "90 menit",
    outcomes: [
      "Mengambil transkrip video YouTube atau rekaman rapat lewat HP maupun laptop",
      "Menyusun notulensi lengkap dengan Prompt P4 atau kirim bertahap P5 untuk teks panjang",
      "Membuat tabel fakta dan angka (P6) lalu memverifikasi minimal 3 poin penting ke sumber asli",
    ],
    keyPoints: [
      {
        title: "Kirim Bertahap (P5) untuk Teks Panjang",
        description:
          "Chatbot gratis punya batas panjang pesan. Pecah transkrip menjadi 3 bagian, kirim berurutan, lalu tutup dengan 'SELESAI' dan petunjuk P4.",
      },
      {
        title: "Stiker [PERIKSA] dan [SUMBER: CARI]",
        description:
          "Perintahkan AI menandai angka, tanggal, nama, atau referensi yang samar agar tidak mengarang bebas.",
      },
      {
        title: "Hitung dan Cocokkan Manual",
        description:
          "AI kadang melewatkan satu angka antara isi dokumen dan tabel ringkasan. Cocokkan poin penting ke data asli.",
      },
    ],
    practiceSummary:
      "Pakai Generator Prompt P4/P5 untuk memecah transkrip panjang otomatis menjadi 3 bagian, lalu catat hasil pengecekan di Kartu Cek Fakta.",
    facilitatorNotes: {
      script:
        "Sesi 3 adalah inti keterampilan produktivitas AI. Begitu Anda menguasai pola transkrip ke P4/P5 lalu ke tabel cek fakta, Anda bisa merapikan webinar, rapat, atau kuliah apa pun.",
      demo:
        "Latihan 'Temukan yang Tidak Beres': tampilkan draf notulensi dengan 1 angka keliru dan 1 nama PIC tertukar, lalu ajak peserta menemukannya dalam 3 menit.",
      faq: [
        {
          q: "Bagaimana kalau video YouTube tidak punya tombol transkrip di aplikasi HP?",
          a: "Buka lewat browser HP mode desktop, pakai perekam suara-ke-teks bawaan HP atau Google Docs Voice Typing, atau gunakan berkas teks latihan yang disediakan.",
        },
      ],
    },
  },
  {
    id: "sesi-4",
    number: 4,
    title: "Mengenal AI Agent",
    subtitle: "Chat vs Agent, CLI vs GUI, cek perangkat, pilih Jalur A atau B",
    duration: "90 menit",
    outcomes: [
      "Paham cara kerja AI Agent yang bisa membaca folder, menyunting dokumen, dan menjalankan SOP (Skill)",
      "Bisa membedakan alat berbasis Terminal (CLI) dan Aplikasi Visual (GUI)",
      "Mengecek spesifikasi perangkat sendiri dan memilih Jalur A (HP/Browser) atau Jalur B (Laptop + Agent)",
    ],
    keyPoints: [
      {
        title: "Jalur A (Wajib) vs Jalur B (Opsional)",
        description:
          "Jalur A memakai chatbot di HP atau browser tanpa instal apa pun dan sudah cukup 100% untuk lulus. Jalur B disiapkan bagi peserta laptop yang ingin mencoba otomatisasi dengan Agent.",
      },
      {
        title: "Mengenal Alat Agent Modern",
        description:
          "Beberapa contoh alat agent saat ini: Claude Code, OpenCode, Antigravity, hingga asisten desktop yang bekerja langsung di folder proyek Anda.",
      },
      {
        title: "3 Aturan Keselamatan Agent",
        description:
          "Agent dapat mengubah atau menghapus file. Bekerjalah di folder khusus, baca dialog izin sebelum setuju, dan simpan cadangan berkas penting.",
      },
    ],
    practiceSummary:
      "Cek spesifikasi Mac atau Windows Anda, pilih Jalur A atau B sesuai kebutuhan, lalu lengkapi 3 checklist keselamatan AI Agent.",
    facilitatorNotes: {
      script:
        "Sesi ini membuka wawasan tentang kerja bareng AI Agent, bukan mewajibkan semua orang memakai terminal. Pastikan peserta Jalur A tetap nyaman dan percaya diri.",
      demo:
        "Tunjukkan demo langsung 5 menit bagaimana AI Agent membaca satu file transkrip mentah di folder laptop dan mengubahnya menjadi dokumen rapi mengikuti file SOP (Skill).",
      faq: [
        {
          q: "Laptop saya RAM 4 GB atau saya hanya pakai HP, apakah tertinggal?",
          a: "Tidak sama sekali. Jalur A menyelesaikan seluruh target kelas sampai Sesi 6 dan tetap berhak mendapat sertifikat penuh.",
        },
      ],
    },
  },
  {
    id: "sesi-5",
    number: 5,
    title: "Proyek Dokumen Final",
    subtitle: "Dokumen atau notulensi pilihan sendiri jadi PDF rapi dan terverifikasi",
    duration: "90 menit",
    outcomes: [
      "Menyelesaikan 1 proyek dokumen utuh dari topik kerja atau webinar pilihan sendiri",
      "Menutup seluruh tanda [PERIKSA] dan [SUMBER: CARI] lewat pengecekan manual",
      "Menjalankan Prompt Kontrol Kualitas (P7) dan Checklist 8 Poin sebelum ekspor PDF",
    ],
    keyPoints: [
      {
        title: "Alur Kerja 6 Langkah",
        description:
          "Siapkan bahan, susun draf (P4/P5), ekstrak tabel fakta (P6), cek sumber asli, audit mutu (P7), lalu tata rapi dan ekspor PDF.",
      },
      {
        title: "Audit Mutu dengan Prompt P7",
        description:
          "Minta AI memeriksa kalimat bertele-tele, ejaan nama yang tidak konsisten, dan klaim tanpa sumber tanpa mengubah isi secara diam-diam.",
      },
      {
        title: "Standar Siap Bagikan",
        description:
          "Periksa seluruh halaman PDF sebelum dikirim (tabel tidak terpotong, judul jelas) dan pastikan izin pemilik materi serta privasi aman.",
      },
    ],
    practiceSummary:
      "Lengkapi Daftar Periksa Dokumen Final (8 poin wajib) dan pastikan nol tanda [PERIKSA] tersisa sebelum mengekspor hasil Anda ke PDF.",
    facilitatorNotes: {
      script:
        "Sesi ini adalah bengkel praktik penuh. Mentor mendampingi peserta satu per satu menyelesaikan verifikasi fakta dan ekspor PDF dari Google Docs atau Word.",
      demo:
        "Demo cepat 3 menit: menempel hasil ke Google Docs di HP atau laptop, merapikan heading dan tabel, lalu memilih 'Simpan sebagai PDF'.",
      faq: [
        {
          q: "Bagaimana jika satu data di video tidak bisa saya temukan sumber aslinya?",
          a: "Beri catatan 'belum terverifikasi' atau hapus dari versi final supaya dokumen Anda tetap dapat dipercaya.",
        },
      ],
    },
  },
  {
    id: "sesi-6",
    number: 6,
    title: "AI untuk Kerja & Usaha",
    subtitle: "Alat bantu kerja, kartu ide usaha jujur, dan rencana uji 7 hari",
    duration: "90 menit",
    outcomes: [
      "Membuat 1 alat bantu kerja atau belajar siap pakai (kartu belajar, soal latihan, peta pikiran, atau draf SOP) dengan P8",
      "Menyusun Kartu Ide Usaha (P9) dan membedah 5 potensi kegagalan secara jujur (P11)",
      "Merancang Rencana Uji 7 Hari (P10) bermodal minimal ke calon pelanggan nyata",
    ],
    keyPoints: [
      {
        title: "Asisten Belajar dan Kerja Harian (P8)",
        description:
          "Ubah dokumen terverifikasi menjadi flashcard belajar, kuis evaluasi tim, kerangka presentasi, atau ringkasan SOP.",
      },
      {
        title: "Uji Ide Tanpa Janji Manis",
        description:
          "Angka harga dan perkiraan pasar masih berupa asumsi sampai terbukti lewat percakapan dengan calon pelanggan sungguhan.",
      },
      {
        title: "Pemeriksaan Awal Wajib",
        description:
          "Cek aspek legal dan izin usaha ke pihak terkait (bukan mengandalkan AI), hormati hak cipta, jaga privasi pelanggan, dan jangan berutang untuk eksperimen.",
      },
    ],
    practiceSummary:
      "Isi Kartu Pemakaian AI, Kartu Ide Usaha (5 pertanyaan + 4 cek awal), Rencana Uji 7 Hari, lalu cek kelayakan Sertifikat Penyelesaian Anda.",
    facilitatorNotes: {
      script:
        "Bagian ide usaha adalah latihan berpikir kritis dan menguji kecil dengan risiko rendah, bukan janji penghasilan instan.",
      demo:
        "Tampilkan 2 contoh hasil PDF peserta dari Sesi 5, lalu praktikkan langsung Prompt P8 dan P11 pada satu ide layanan sederhana.",
      faq: [
        {
          q: "Bolehkah memakai AI untuk menyusun kontrak legal atau nasihat pajak final?",
          a: "AI boleh membantu membuat daftar pertanyaan atau draf awal untuk dipelajari, tetapi kepastian hukum dan pajak wajib dicek ke profesional atau aturan resmi.",
        },
      ],
    },
  },
];

export const PROMPTS: PromptItem[] = [
  {
    id: "p1",
    code: "P1",
    title: "Meringkas teks pendek secara akurat",
    session: "Sesi 1",
    prompt: `Ringkas teks di bawah dalam 5 poin pendek berbahasa Indonesia sederhana.
Jangan menambah informasi yang tidak ada di teks. Kalau ada bagian yang kurang jelas, tulis "kurang jelas".

TEKS:
[ISI DI SINI]`,
    checkResult: "Cocokkan tiap poin ke teks asli. Coret poin apa pun yang tidak ada di teks.",
  },
  {
    id: "p2",
    code: "P2",
    title: "Rumus 5 Baris (kerangka semua prompt)",
    session: "Sesi 2",
    prompt: `KONTEKS : [siapa saya, ini untuk apa]
TUJUAN  : [hasil yang saya mau]
BATASAN : [yang tidak boleh / jumlah kata / gaya bahasa]
CONTOH  : [contoh hasil yang saya suka, boleh kosong]
HASIL AKHIR: [bentuk: poin, tabel, email, dokumen 1 halaman]`,
    checkResult:
      "Pastikan 4 baris wajib terisi (KONTEKS, TUJUAN, BATASAN, HASIL AKHIR). Baris CONTOH opsional.",
  },
  {
    id: "p3",
    code: "P3",
    title: "Ringkasan rapat atau webinar 1 halaman",
    session: "Sesi 2",
    prompt: `KONTEKS : Saya menyusun ringkasan rapat/webinar untuk tim. Teks di bawah adalah transkrip otomatis, jadi mungkin ada salah dengar nama, istilah, atau angka.
TUJUAN  : Buat ringkasan rapi sepanjang 1 halaman.
BATASAN : Pakai bahasa Indonesia yang lugas dan profesional (gaya dokumen, bukan percakapan lisan). Jangan mengarang angka, tanggal, atau nama penanggung jawab yang tidak disebut di teks. Kalau ragu, tulis "[PERIKSA]".
HASIL AKHIR: judul, 5 poin utama, daftar tindak lanjut singkat, dan satu daftar "yang perlu saya periksa".

TRANSKRIP:
[ISI DI SINI]`,
    checkResult:
      "Cek apakah ada angka, tanggal, atau nama yang muncul padahal tidak disebut di teks. Hapus atau tandai.",
  },
  {
    id: "p4",
    code: "P4",
    title: "Notulensi atau dokumen lengkap, format baku",
    session: "Sesi 3 & 5",
    prompt: `KONTEKS : Saya menyusun notulensi lengkap dari rekaman rapat/webinar untuk dibagikan ke tim. Teks di bawah adalah transkrip otomatis sehingga mungkin ada salah dengar nama, istilah, atau angka.
INFO MATERI:
- Judul      : [ISI DI SINI]
- Pembicara  : [ISI DI SINI]
- Tanggal    : [ISI DI SINI, atau tulis "tidak diketahui"]
- Sumber     : [ISI DI SINI: tautan video/rekaman]
TUJUAN  : Susun dokumen notulensi lengkap yang rapi dan enak dibaca.
BATASAN :
- Bahasa Indonesia yang baik, lugas, dan profesional. Hindari basa-basi lisan, sapaan, candaan, dan pengumuman di luar topik.
- Susun dengan bagian bernomor (I., II., III.) dan subbagian bila perlu.
- Setiap kutipan penting, data statistik, atau referensi ditulis jelas beserta sumbernya jika disebut di teks.
- JANGAN mengarang angka, nama peraturan, tautan, atau kutipan. Jika sumber tidak disebut di teks, tulis "[SUMBER: CARI]".
- Jangan menambah keterangan yang tidak ada di transkrip.
- Beri tanda [PERIKSA] pada nama, angka, atau bagian apa pun yang meragukan.
HASIL AKHIR: judul, kartu info materi, isi per bagian, ringkasan tindak lanjut, lalu di akhir tabel "Daftar fakta & angka yang harus saya cek" (kolom: klaim/angka, sumber di teks, status). Pastikan jumlah poin penting di isi cocok dengan baris tabel.

TRANSKRIP:
[ISI DI SINI]`,
    checkResult:
      "Cocokkan jumlah poin di isi dan baris tabel. Tutup semua [PERIKSA] dan [SUMBER: CARI] dari sumber asli.",
  },
  {
    id: "p5",
    code: "P5",
    title: "Teks terlalu panjang: kirim bertahap",
    session: "Sesi 3",
    prompt: `Pesan 1:
Saya akan mengirim transkrip dalam beberapa bagian. Jangan menjawab dulu sampai saya tulis "SELESAI". Setelah itu baru susun notulensi sesuai petunjuk yang akan saya kirim.

Pesan 2, 3, dst.:
BAGIAN 1 dari 3: [ISI DI SINI]

Pesan terakhir:
SELESAI. Sekarang susun dokumen lengkap dari ketiga bagian tadi dengan petunjuk berikut:
[TEMPEL PETUNJUK P4 TANPA BARIS TRANSKRIP]`,
    checkResult: "Pastikan bagian akhir materi atau rapat ikut terangkum, bukan hanya bagian awalnya.",
  },
  {
    id: "p6",
    code: "P6",
    title: "Ekstrak daftar fakta dan angka untuk dicek",
    session: "Sesi 3 & 5",
    prompt: `Dari dokumen di bawah, buat tabel semua fakta penting (angka, tanggal, nama tokoh/PIC, kutipan, dan rujukan): nomor urut, jenis, isi singkat, sumber yang tertulis, dan kolom kosong "Hasil cek saya".
Jangan menilai benar/salah dan jangan menambah sumber baru dari luar teks. Salin persis tanda [PERIKSA] atau [SUMBER: CARI] yang ada.

DOKUMEN:
[ISI DI SINI]`,
    checkResult: "Verifikasi satu per satu ke sumber asli dan isi kolom 'Hasil cek saya'.",
  },
  {
    id: "p7",
    code: "P7",
    title: "Kontrol kualitas dokumen sebelum dibagikan",
    session: "Sesi 5",
    prompt: `Periksa dokumen di bawah. Jangan mengubah isinya dulu. Beri daftar temuan saja untuk:
1. Kalimat yang masih berbunyi seperti transkrip lisan atau bertele-tele.
2. Nama orang, produk, atau istilah yang ditulis tidak konsisten.
3. Klaim, angka, atau tanggal penting tanpa sumber jelas.
4. Bagian yang kurang nyambung dengan judul subbabnya.
5. Tanda [PERIKSA] atau [SUMBER: CARI] yang masih tertinggal.
Untuk setiap temuan, kutip kalimatnya dan beri saran perbaikan singkat.

DOKUMEN:
[ISI DI SINI]`,
    checkResult: "Temuan AI adalah masukan. Anda tetap pemegang keputusan akhir atas setiap revisi.",
  },
  {
    id: "p8",
    code: "P8",
    title: "Alat bantu kerja dan belajar (Flashcard, Kuis, Peta Pikiran)",
    session: "Sesi 6",
    prompt: `-- KARTU BELAJAR (FLASHCARD) --
Dari teks di bawah, buat 10 kartu belajar (pertanyaan di depan, jawaban ringkas di belakang). Hanya gunakan isi teks; jangan menambah informasi di luar teks.
TEKS: [ISI DI SINI]

-- SOAL LATIHAN / EVALUASI TIM --
Dari teks di bawah, buat 8 soal pilihan ganda dan 2 soal esai singkat, lengkap dengan kunci jawaban dan kutipan kalimat dasar dari teks.
TEKS: [ISI DI SINI]

-- PETA PIKIRAN / KERANGKA PRESENTASI --
Susun isi di bawah menjadi peta pikiran bertingkat: 1 topik utama, 4 sampai 6 cabang pokok, masing-masing 2 sampai 3 subpoin konkret.
ISI: [ISI DI SINI]`,
    checkResult: "Pastikan setiap kartu atau soal bisa ditunjukkan dasarnya di dokumen asli.",
  },
  {
    id: "p9",
    code: "P9",
    title: "Kartu ide usaha atau side project (5 pertanyaan)",
    session: "Sesi 6",
    prompt: `Saya punya ide usaha/layanan: [ISI DI SINI: satu kalimat]. Bantu saya mengisi kartu ide dengan bertanya satu per satu (jangan langsung menjawab sendiri):
1. Siapa calon pelanggannya dan masalah nyata apa yang mereka alami?
2. Apa solusi yang saya tawarkan dan apa bedanya dari opsi yang sudah ada?
3. Berapa modal paling kecil untuk mencoba prototipe awal?
4. Bagaimana cara mereka membayar dan berapa perkiraan harganya (tandai sebagai asumsi)?
5. Apa risiko terbesarnya (operasional, privasi, atau legalitas)?
Setelah semua saya jawab, rangkum menjadi satu kartu yang rapi.`,
    checkResult: "Ingat: seluruh angka di kartu ini masih berupa asumsi sampai diuji ke calon pelanggan nyata.",
  },
  {
    id: "p10",
    code: "P10",
    title: "Rencana uji ide 7 hari (tanpa modal besar)",
    session: "Sesi 6",
    prompt: `Dari kartu ide berikut, buat rencana uji 7 hari dengan modal sekecil mungkin. Targetnya belajar dan validasi masalah, bukan langsung jualan besar.
Hari 1: daftar hal legalitas/izin/privasi yang perlu dicek, serta kalimat penawaran dalam 1 kalimat jelas.
Hari 2 sampai 4: bicara dengan 3 sampai 5 calon pelanggan nyata dan catat apakah masalahnya benar-benar mendesak.
Hari 5: rangkum respons, keberatan, dan pola yang muncul.
Hari 6 sampai 7: putuskan lanjut, ubah arah, atau berhenti, lalu tulis pelajarannya.
Maksimal 30 menit per hari. Jangan menjanjikan angka penghasilan.
KARTU IDE: [ISI DI SINI]`,
    checkResult: "Pastikan rencana cukup ringan untuk benar-benar dikerjakan sendiri pekan ini.",
  },
  {
    id: "p11",
    code: "P11",
    title: "Uji realitas: cari 5 alasan ide bisa gagal",
    session: "Sesi 6",
    prompt: `Berperanlah sebagai rekan bisnis yang jujur dan kritis. Untuk ide di bawah, tulis 5 alasan paling mungkin ide ini gagal dan 1 langkah murah untuk menguji risiko terbesarnya dalam minggu ini. Jangan memuji.
IDE: [ISI DI SINI]`,
    checkResult: "Pilih 1 risiko yang paling mengkhawatirkan, lalu jadikan fokus wawancara di Rencana 7 Hari.",
  },
];

export const GLOSSARY: GlossaryItem[] = [
  { term: "AI (Kecerdasan Buatan)", meaning: "Program komputer yang mampu memahami instruksi, merangkum, dan menyusun teks atau media", analogy: "Asisten kerja baru yang sangat cepat membaca" },
  { term: "Chatbot", meaning: "AI yang diajak berdiskusi lewat kolom ketik di browser atau aplikasi HP", analogy: "Teman diskusi lewat aplikasi pesan" },
  { term: "AI Generatif", meaning: "AI yang menciptakan konten baru berupa tulisan, gambar, suara, atau video", analogy: "Kreator yang membuat draf sesuai pesanan" },
  { term: "Agent (Agentic AI)", meaning: "AI yang dapat mengeksekusi serangkaian langkah kerja di komputer sampai tuntas", analogy: "Asisten yang diberi SOP lalu mengerjakannya langsung di meja kerja" },
  { term: "Prompt", meaning: "Perintah atau instruksi tertulis yang kita berikan kepada AI", analogy: "Brief kerja atau surat perintah kerja" },
  { term: "Model", meaning: "Mesin pemroses utama ('otak') di balik layanan AI", analogy: "Mesin di dalam mobil" },
  { term: "Token", meaning: "Potongan kata yang dihitung AI sebagai satuan panjang teks atau biaya", analogy: "Jumlah halaman yang bisa dibaca sekali duduk" },
  { term: "Konteks (Context Window)", meaning: "Seluruh informasi yang bisa dilihat AI dalam satu sesi percakapan", analogy: "Luas meja kerja: yang tidak ada di meja, tidak terlihat" },
  { term: "Halusinasi", meaning: "AI mengarang fakta, angka, atau sumber dengan nada meyakinkan", analogy: "Orang yang tidak tahu, tapi malu mengaku tidak tahu" },
  { term: "Iterasi", meaning: "Memperbaiki hasil AI secara bertahap lewat umpan balik spesifik", analogy: "Revisi naskah bersama editor" },
  { term: "Transkrip", meaning: "Teks hasil pengubahan ucapan dari video atau rekaman suara", analogy: "Catatan kasar dari rekaman rapat" },
  { term: "Notulensi", meaning: "Catatan rapat atau webinar yang sudah dirapikan per topik dan tindak lanjut", analogy: "Catatan mentah yang sudah diolah menjadi laporan siap baca" },
  { term: "Verifikasi", meaning: "Mencocokkan angka, nama, atau klaim AI ke sumber asli", analogy: "Cek mutasi rekening sebelum percaya bukti transfer" },
  { term: "Sumber Primer", meaning: "Dokumen asli, laporan resmi, atau rekaman langsung sebagai rujukan", analogy: "Dokumen aslinya, bukan sekadar katanya" },
  { term: "Skill / SOP Agent", meaning: "Berkas petunjuk kerja baku agar AI Agent mengulang standar hasil yang sama", analogy: "Buku SOP perusahaan" },
  { term: "Terminal / CLI", meaning: "Layar teks untuk mengetik perintah langsung ke komputer secara presisi", analogy: "Jalur cepat ke ruang mesin komputer" },
  { term: "GUI (Aplikasi)", meaning: "Cara mengoperasikan program lewat jendela, ikon, tombol, dan menu", analogy: "Dasbor tombol yang tinggal diklik" },
  { term: "Cloud / Server", meaning: "Komputer penyedia layanan AI di internet tempat permintaan kita diproses", analogy: "Dapur pusat: kita kirim pesanan, hasil dikirim balik" },
  { term: "Template", meaning: "Kerangka baku siap pakai yang tinggal diisi bagian kosongnya", analogy: "Formulir standar yang tinggal dilengkapi" },
  { term: "Privasi / Data Pelatihan", meaning: "Pengaturan apakah percakapan Anda boleh dipakai untuk melatih model AI", analogy: "Ruang rapat tertutup vs obrolan di tempat umum" },
  { term: "Anonymization (Penyamaran)", meaning: "Mengganti nama asli, angka sensitif, atau kontak sebelum dikirim ke AI", analogy: "Menutup nama nasabah saat membahas contoh kasus" },
  { term: "Validasi Ide", meaning: "Menguji minat pasar secara kecil sebelum menanam modal besar", analogy: "Membuat sampel kecil sebelum produksi massal" },
  { term: "Asumsi", meaning: "Dugaan sementara yang belum terbukti oleh data lapangan", analogy: "Perkiraan di kertas, bukan fakta penjualan" },
  { term: "Prototipe", meaning: "Versi awal sederhana dari produk atau layanan untuk diuji ke pengguna", analogy: "Maket rumah sebelum pembangunan dimulai" },
  { term: "RAM", meaning: "Memori kerja sementara di laptop atau HP saat program berjalan", analogy: "Luas meja kerja aktif" },
  { term: "Ruang Disk (Storage)", meaning: "Kapasitas penyimpanan permanen berkas di perangkat", analogy: "Kapasitas lemari arsip" },
  { term: "Intel / Apple Silicon", meaning: "Dua arsitektur prosesor Mac (Apple Silicon mencakup seri M1, M2, M3, M4)", analogy: "Dua jenis mesin berbeda yang butuh suku cadang sesuai" },
  { term: "Subtitle / CC", meaning: "Teks ucapan yang tampil sinkron di video", analogy: "Teks berjalan di layar video" },
  { term: "Akun Gratis vs Berbayar", meaning: "Paket pemakaian AI: gratis punya batas kuota pesan, berbayar lebih longgar", analogy: "Akses reguler vs langganan prioritas" },
  { term: "Ekspor PDF", meaning: "Menyimpan dokumen ke format tetap agar tata letak tidak berubah di perangkat lain", analogy: "Mencetak dokumen rapi ke amplop tersegel" },
  { term: "[PERIKSA]", meaning: "Tanda dari AI bahwa bagian tersebut meragukan dan wajib dicek manusia", analogy: "Stiker kuning 'cek dulu sebelum kirim'" },
  { term: "[SUMBER: CARI]", meaning: "Tanda bahwa rujukan belum disebut di teks dan harus dicari di sumber asli", analogy: "Alamat rujukan yang masih harus dilengkapi" },
  { term: "OTP & API Key", meaning: "Kode akses rahasia sekali pakai atau kunci akun aplikasi. Dilarang dibagikan", analogy: "Kunci brankas pribadi" },
  { term: "PIC (Person in Charge)", meaning: "Orang yang bertanggung jawab mengeksekusi suatu tugas tindak lanjut", analogy: "Penanggung jawab utama satu pekerjaan" },
  { term: "Yes-Man Bias", meaning: "Kecenderungan AI memuji ide pengguna meski punya risiko besar", analogy: "Teman yang selalu bilang 'bagus' padahal belum mengecek risikonya" },
  { term: "Workflow (Alur Kerja)", meaning: "Urutan langkah kerja dari bahan mentah sampai hasil akhir yang siap dipakai", analogy: "Jalur produksi yang rapi dari awal sampai selesai" },
];

export const DOCUMENT_CHECKLIST = [
  "Judul dokumen, pembicara atau konteks, tanggal, dan sumber tertulis jelas.",
  "Gaya bahasa profesional dan lugas (bukan salinan percakapan lisan bertele-tele).",
  "Seluruh angka, tanggal, nama orang, dan istilah penting sudah dicocokkan ke sumber asli.",
  "Klaim yang belum ketemu sumbernya sudah ditandai 'belum terverifikasi' atau dihapus.",
  "Ejaan nama orang, produk, dan istilah konsisten dari awal sampai akhir.",
  "Tidak ada sapaan, candaan di luar topik, atau data pribadi dan rahasia yang ikut terbawa.",
  "Tidak ada satu pun tanda [PERIKSA] atau [SUMBER: CARI] yang masih tersisa.",
  "Seluruh halaman PDF sudah dibaca ulang dan izin distribusi materi sudah jelas.",
];

export const BUSINESS_PRECHECKS = [
  "Aspek legal, kontrak, dan izin usaha dicek ke pihak berwenang atau ahli (bukan mengandalkan AI).",
  "Hak cipta dan izin penggunaan materi pihak lain sudah jelas.",
  "Batas modal dan waktu yang siap dicoba sudah ditentukan. Tidak berutang untuk eksperimen.",
  "Privasi aman: tidak memasukkan data pribadi atau catatan rahasia pelanggan ke AI publik.",
];

export const GRADUATION_CRITERIA = [
  "Menyelesaikan 1 dokumen atau notulensi lengkap buatan sendiri hingga jadi PDF rapi.",
  "Memverifikasi minimal 3 fakta, angka, atau sumber penting di Kartu Cek Fakta.",
  "Seluruh 8 poin Daftar Periksa Dokumen Final terpenuhi tanpa sisa [PERIKSA].",
  "Membuat 1 Kartu Pemakaian AI untuk Kerja atau Belajar (P8).",
  "Menyusun 1 Kartu Ide Usaha lengkap dengan 4 pemeriksaan awal dan Rencana Uji 7 Hari.",
];

export const FOLLOWUP_4_WEEKS = [
  {
    week: "Minggu 1",
    target: "Buat dokumen atau notulensi kedua secara mandiri dari rapat atau webinar pilihan Anda",
    milestone: "PDF kedua selesai dan terverifikasi",
  },
  {
    week: "Minggu 2",
    target: "Kirim dokumen kedua ke Kang Aris di grup kelas untuk mendapatkan umpan balik",
    milestone: "Masukan diterima dan direvisi",
  },
  {
    week: "Minggu 3",
    target: "Terapkan AI untuk 1 kebutuhan rutin kerja atau belajar lain (email, SOP, flashcard, atau soal)",
    milestone: "Kartu Pemakaian kedua aktif dipakai",
  },
  {
    week: "Minggu 4",
    target: "Laporkan hasil Rencana Uji 7 Hari dan ikuti sesi evaluasi bersama (60 menit)",
    milestone: "Keputusan jelas: lanjut, ubah, atau berhenti",
  },
];

export const FACILITATOR_KEYS = {
  sesi2Findings: [
    {
      issue: "AI meringkas angka jam kerja secara meleset atau membulatkan tanpa menyebut sumber",
      check: "Bandingkan dengan teks asli: staf menghabiskan '4 sampai 6 jam per minggu' menurut data operasional Mbak Dini.",
    },
    {
      issue: "AI mengubah syarat uji coba UMKM dari 5 orang menjadi jumlah lain atau menambahkan estimasi omzet",
      check: "Teks asli menyebut wawancara 5 pemilik UMKM dan minimal 3 orang bersedia mencoba, tanpa angka omzet.",
    },
  ],
  sesi3Findings: [
    {
      finding: "Jumlah poin di tabel tindak lanjut kadang hanya mencantumkan 2 dari 3 PIC (Mbak Dini, Mas Bagus, dan seluruh tim)",
      howToSpot: "Hitung manual jumlah tindak lanjut di paragraf penutup transkrip (harus ada 3 butir jelas).",
    },
    {
      finding: "AI sering menambahkan tanggal kalender fiktif untuk 'Rabu' atau 'Jumat depan'",
      howToSpot: "Cek transkrip mentah: hanya disebut 'hari Rabu' dan 'Jumat depan jam tujuh malam', sehingga tanggal pasti wajib ditandai [PERIKSA].",
    },
    {
      finding: "AI kadang menghilangkan catatan penting tentang konsultasi legalitas dan privasi data",
      howToSpot: "Pastikan poin pemeriksaan legal dan privasi ikut masuk sebagai keputusan, bukan terpotong.",
    },
  ],
};

export const DOWNLOAD_RESOURCES: DownloadResource[] = [
  {
    id: "dl-teks-pendek",
    title: "Teks Latihan Sesi 1 (Ringkas Cepat)",
    description: "Paragraf evaluasi formulir produk (110 kata) untuk latihan pertama Prompt P1.",
    category: "latihan",
    fileType: "TXT",
    filename: "teks-latihan-sesi-1.txt",
    content: PRACTICE_TEXT_SHORT,
  },
  {
    id: "dl-teks-panjang",
    title: "Transkrip Latihan Rapat dan Webinar (Utuh)",
    description: "Transkrip mentah untuk praktik Sesi 2 (P3) dan Sesi 3 (P4/P5 plus Cek Fakta).",
    category: "latihan",
    fileType: "TXT",
    filename: "transkrip-latihan-rapat-webinar.txt",
    content: PRACTICE_TEXT_LONG,
  },
  {
    id: "dl-prompt-pack",
    title: "Kumpulan 11 Prompt Siap Pakai (P1 sampai P11)",
    description: "Seluruh kerangka prompt kelas versi umum lengkap dengan panduan cara cek hasilnya.",
    category: "utama",
    fileType: "MD",
    filename: "prompt-siap-pakai-kelas-ai-praktis.md",
    content: `# Kumpulan 11 Prompt Siap Pakai - Kelas AI Praktis (Kang Aris)\n\n${PROMPTS.map(
      (p) =>
        `## ${p.code}: ${p.title} (${p.session})\n\n\`\`\`\n${p.prompt}\n\`\`\`\n\n**Cek hasilnya:** ${p.checkResult}\n`
    ).join("\n")}`,
  },
  {
    id: "dl-kamus",
    title: "Kamus Mini 36 Istilah AI Sehari-hari",
    description: "Ringkasan istilah AI modern dengan arti singkat dan perumpamaan mudah.",
    category: "panduan",
    fileType: "MD",
    filename: "kamus-mini-ai-praktis.md",
    content: `# Kamus Mini AI - Kelas AI Praktis (Kang Aris)\n\n| Istilah | Artinya | Perumpamaan |\n|---|---|---|\n${GLOSSARY.map(
      (g) => `| **${g.term}** | ${g.meaning} | ${g.analogy} |`
    ).join("\n")}\n`,
  },
  {
    id: "dl-jalur-hp",
    title: "Panduan Praktik Khusus Jalur HP (Jalur A)",
    description: "Langkah praktis salin-tempel teks panjang, pecah transkrip 3 bagian, dan ekspor PDF di HP.",
    category: "panduan",
    fileType: "MD",
    filename: "panduan-jalur-hp-kelas-ai.md",
    content: `# Panduan Jalur HP - Kelas AI Praktis (Kang Aris)

## 1. Jurus Salin-Tempel Teks Panjang di HP
1. Tekan lama pada teks atau gunakan tombol **Salin** langsung dari Portal Belajar.
2. Buka aplikasi ChatGPT, Claude, atau Gemini di HP.
3. Ketuk lama kolom ketik, pilih **Tempel**.

## 2. Mengolah Teks Panjang (Prompt P5)
1. Buka tab **Praktik Sesi 3** di Portal Belajar.
2. Tempel transkrip penuh; sistem otomatis memecahnya menjadi Bagian 1, 2, dan 3.
3. Kirim pesan pembuka P5, lalu kirim Bagian 1, Bagian 2, Bagian 3 secara berurutan, dan tutup dengan perintah **SELESAI + P4**.

## 3. Menyimpan Hasil Menjadi PDF di HP
1. Salin hasil final yang sudah Anda cek faktanya (nol tanda \`[PERIKSA]\`).
2. Tempel ke **Google Docs** di HP, rapikan judul dan tabel.
3. Ketuk menu titik tiga -> **Bagikan & ekspor** -> **Simpan sebagai PDF**.
4. Buka PDF hasilnya dan baca ulang dari halaman pertama hingga terakhir sebelum dikirim.
`,
  },
  {
    id: "dl-panduan-narasumber",
    title: "Panduan dan Kunci Latihan Mentor (Sesi 1 sampai 6)",
    description: "Naskah pembuka, catatan demo, FAQ kelas, dan kunci temuan latihan Sesi 2 dan 3.",
    category: "narasumber",
    fileType: "MD",
    filename: "panduan-mentor-kang-aris.md",
    content: `# Panduan Mentor - Kelas AI Praktis (Kang Aris)\n\n${SESSIONS.map(
      (s) =>
        `## Sesi ${s.number}: ${s.title}\n- **Naskah Pembuka:** ${s.facilitatorNotes.script}\n- **Catatan Demo:** ${s.facilitatorNotes.demo}\n- **FAQ:**\n${s.facilitatorNotes.faq
          .map((f) => `  - **${f.q}** -> ${f.a}`)
          .join("\n")}\n`
    ).join("\n")}\n\n## Kunci Latihan Sesi 2\n${FACILITATOR_KEYS.sesi2Findings
      .map((f) => `- **${f.issue}**: ${f.check}`)
      .join("\n")}\n\n## Kunci Latihan Sesi 3\n${FACILITATOR_KEYS.sesi3Findings
      .map((f) => `- **${f.finding}** *(Cara cek: ${f.howToSpot})*`)
      .join("\n")}\n`,
  },
];
