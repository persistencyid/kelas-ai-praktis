export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SESSION_QUIZZES: Record<number, QuizQuestion[]> = {
  1: [
    {
      id: "s1-q1",
      question: "Mengapa AI terkadang memberikan angka atau referensi yang salah dengan nada sangat yakin?",
      options: [
        "Karena AI sengaja ingin menipu pengguna",
        "Karena AI bekerja menebak kelanjutan kata dari pola, sehingga bisa berhalusinasi saat tidak tahu",
        "Karena koneksi internet pengguna sedang lambat",
        "Karena chatbot versi gratis selalu memberi jawaban palsu",
      ],
      correctIndex: 1,
      explanation:
        "Halusinasi terjadi karena AI memprediksi kata dari pola bahasa, bukan mengecek fakta secara sadar. Fakta penting tetap harus dicek manusia.",
    },
    {
      id: "s1-q2",
      question: "Apa perbedaan utama antara Chatbot AI dan AI Agent?",
      options: [
        "Chatbot hanya bisa dipakai di HP, sedangkan Agent hanya di tablet",
        "Chatbot hanya menjawab di kolom percakapan, sedangkan Agent dapat menjalankan langkah kerja nyata seperti membaca dan menulis file",
        "Chatbot selalu gratis, sedangkan Agent tidak butuh internet",
        "Tidak ada perbedaan, keduanya nama lain untuk hal yang sama",
      ],
      correctIndex: 1,
      explanation:
        "Chatbot berhenti di jawaban teks pada layar. AI Agent dapat menjalankan rangkaian langkah kerja di komputer sesuai izin Anda.",
    },
    {
      id: "s1-q3",
      question: "Data manakah yang TIDAK BOLEH dimasukkan ke chatbot AI publik?",
      options: [
        "Ringkasan artikel berita publik",
        "Draf pengumuman acara umum yang sudah boleh disebar",
        "Password akun, kode OTP, nomor KTP, dan data rahasia klien atau kantor",
        "Daftar pertanyaan wawancara latihan",
      ],
      correctIndex: 2,
      explanation:
        "Rahasia pribadi, kredensial (password, OTP, API key), dan data rahasia pihak lain dilarang masuk ke AI publik.",
    },
    {
      id: "s1-q4",
      question: "Langkah privasi apa yang sebaiknya dilakukan tepat setelah membuat akun chatbot?",
      options: [
        "Menghapus aplikasi browser setelah dipakai",
        "Mematikan opsi pelatihan data (Improve the model atau Aktivitas) di pengaturan privasi",
        "Membagikan akun ke seluruh anggota tim agar hemat",
        "Menyimpan semua dokumen penting hanya di riwayat chat",
      ],
      correctIndex: 1,
      explanation:
        "Banyak paket gratis mengaktifkan pelatihan model dari riwayat chat secara bawaan. Matikan setelan itu dan simpan hasil penting di catatan pribadi.",
    },
    {
      id: "s1-q5",
      question: "Setelah meminta AI meringkas teks pendek dengan Prompt P1, apa langkah wajib berikutnya?",
      options: [
        "Langsung sebarkan hasilnya ke grup kerja tanpa dibaca",
        "Cocokkan setiap poin dengan teks asli dan coret poin yang tidak ada di sumber",
        "Minta AI menulis ulang sampai 10 halaman",
        "Hapus teks aslinya agar memori HP lega",
      ],
      correctIndex: 1,
      explanation:
        "Kebiasaan verifikasi dimulai dari teks pendek: pastikan tidak ada tambahan informasi yang mengada-ada di luar teks asli.",
    },
  ],
  2: [
    {
      id: "s2-q1",
      question: "Dalam Rumus 5 Baris (P2), baris manakah yang sifatnya opsional dan boleh dikosongkan?",
      options: ["KONTEKS", "TUJUAN", "CONTOH", "HASIL AKHIR"],
      correctIndex: 2,
      explanation:
        "Empat baris wajib adalah KONTEKS, TUJUAN, BATASAN, dan HASIL AKHIR. Baris CONTOH membantu saat ingin meniru gaya tulisan tertentu, tetapi boleh dikosongkan.",
    },
    {
      id: "s2-q2",
      question: "Mengapa perintah singkat seperti 'Tolong rapikan ini' sering menghasilkan jawaban acak?",
      options: [
        "Karena AI tidak mengerti bahasa Indonesia",
        "Karena AI tidak tahu audiens, batasan, gaya bahasa, dan bentuk hasil akhir yang kita mau",
        "Karena prompt harus ditulis minimal 500 kata",
        "Karena chatbot hanya bekerja baik di malam hari",
      ],
      correctIndex: 1,
      explanation:
        "Makin jelas konteks, batasan, dan format hasil akhirnya, makin kecil ruang bagi AI untuk menebak.",
    },
    {
      id: "s2-q3",
      question: "Apa yang dimaksud dengan putaran perbaikan (iterasi) saat memakai AI?",
      options: [
        "Menutup aplikasi dan membuat akun baru dari awal",
        "Memeriksa hasil pertama, menemukan bagian yang meleset, lalu memberi instruksi koreksi spesifik ke AI",
        "Mengirim prompt yang sama persis berulang 5 kali",
        "Menyalin hasil AI apa adanya lalu mengganti jenis font saja",
      ],
      correctIndex: 1,
      explanation:
        "Anggap jawaban pertama sebagai draf mentah. Satu atau dua putaran perbaikan biasanya langsung membuat hasilnya jauh lebih tajam.",
    },
    {
      id: "s2-q4",
      question: "Mengapa kita menulis 'Jika ragu, tulis [PERIKSA]' pada bagian BATASAN?",
      options: [
        "Supaya tulisan terlihat lebih teknis",
        "Untuk menahan kebiasaan AI menebak bagian yang samar dan menandai titik yang wajib kita cek",
        "Agar AI otomatis mencari jawaban di semua buku dunia",
        "Supaya jumlah kata menjadi lebih panjang",
      ],
      correctIndex: 1,
      explanation:
        "Memberi AI jalan keluar yang jujur ([PERIKSA]) jauh lebih aman daripada memaksanya mengisi celah kosong dengan karangan.",
    },
    {
      id: "s2-q5",
      question: "Apa ciri tulisan bergaya dokumen profesional dibandingkan transkrip lisan?",
      options: [
        "Penuh kata 'eee...', sapaan pembuka, dan candaan pembicara",
        "Mengulang kalimat 'pembicara menjelaskan bahwa...' di setiap paragraf",
        "Lugas, tersusun per pokok bahasan, tanpa basa-basi lisan di luar inti materi",
        "Selalu memakai bahasa Inggris di setiap kalimat",
      ],
      correctIndex: 2,
      explanation:
        "Gaya dokumen langsung menyajikan inti bahasan secara rapi dan enak dibaca tanpa menyalin ulang pengulangan lisan.",
    },
  ],
  3: [
    {
      id: "s3-q1",
      question: "Apa solusi terbaik jika transkrip video atau rapat terlalu panjang untuk dikirim sekaligus ke chatbot gratis?",
      options: [
        "Potong dan buang separuh akhir rekaman",
        "Kirim bertahap memakai pola P5 (Bagian 1, 2, 3) lalu tutup dengan 'SELESAI' dan petunjuk P4",
        "Kecilkan ukuran huruf di HP lalu tempel lagi",
        "Ganti semua kalimat menjadi singkatan",
      ],
      correctIndex: 1,
      explanation:
        "Teknik kirim bertahap (P5) mencegah teks terpotong dan membantu AI membaca rekaman dari awal sampai akhir.",
    },
    {
      id: "s3-q2",
      question: "Apa arti stiker [SUMBER: CARI] dalam format prompt notulensi lengkap (P4)?",
      options: [
        "Bagian tersebut boleh langsung dihapus",
        "Referensi atau sumber data tidak disebut di transkrip sehingga manusia perlu mencarinya di sumber asli",
        "AI sudah mengecek sumber tersebut dan menjamin kebenarannya",
        "Tanda bahwa file transkrip rusak",
      ],
      correctIndex: 1,
      explanation:
        "Stiker [SUMBER: CARI] mencegah AI mengarang nama laporan, pasal, atau tautan yang tidak disebut di transkrip.",
    },
    {
      id: "s3-q3",
      question: "Setelah AI membuat tabel daftar fakta dan angka (P6), kesalahan halus apa yang masih mungkin muncul?",
      options: [
        "Jumlah baris tabel tidak cocok dengan isi dokumen, atau ada angka salah dengar dari transkrip",
        "Tabel tidak bisa dibaca oleh manusia",
        "AI pasti benar 100% jika sudah berbentuk tabel",
        "Warna tabel menjadi hitam putih",
      ],
      correctIndex: 0,
      explanation:
        "AI bisa salah hitung atau melewatkan satu butir antara isi dan tabel. Tetap hitung manual dan cocokkan angka penting ke data asli.",
    },
    {
      id: "s3-q4",
      question: "Mengapa kita perlu menyertakan blok INFO MATERI (Judul, Pembicara, Tanggal, Sumber) di awal Prompt P4?",
      options: [
        "Agar AI tidak perlu membaca transkripnya",
        "Agar header dokumen akurat dan AI tidak menebak nama pembicara atau tanggal acara",
        "Karena chatbot akan error jika tidak ada tanggal",
        "Hanya untuk memperpanjang isi prompt",
      ],
      correctIndex: 1,
      explanation:
        "Transkrip otomatis sering salah mengeja nama pembicara atau tidak mencatat tanggal. Blok INFO MATERI menjaga ketepatan data pembuka.",
    },
    {
      id: "s3-q5",
      question: "Saat menemukan klaim atau angka penting di draf notulensi yang belum ketemu sumber aslinya, apa langkah terbaik?",
      options: [
        "Tetap cantumkan seolah-olah fakta pasti agar terlihat meyakinkan",
        "Tandai 'belum terverifikasi' atau hapus dari dokumen resmi sebelum dibagikan",
        "Minta AI mengarang nama buku referensi yang cocok",
        "Ganti angkanya dengan perkiraan sendiri",
      ],
      correctIndex: 1,
      explanation:
        "Kredibilitas dokumen ada di tangan Anda. Fakta yang belum bisa dibuktikan jangan disajikan sebagai data pasti.",
    },
  ],
  4: [
    {
      id: "s4-q1",
      question: "Apakah peserta yang hanya punya HP (Jalur A) tetap bisa lulus kelas ini?",
      options: [
        "Tidak bisa, semua peserta wajib memasang terminal di laptop",
        "Bisa penuh. Jalur A (HP/browser) adalah jalur utama yang wajib dikuasai, sedangkan Jalur B opsional",
        "Hanya bisa ikut sampai Sesi 2 saja",
        "Harus meminjam laptop kantor setiap hari",
      ],
      correctIndex: 1,
      explanation:
        "Jalur A sudah mencakup seluruh target kelas sampai proyek akhir PDF. Jalur B adalah pengayaan bagi yang ingin mencoba AI Agent di laptop.",
    },
    {
      id: "s4-q2",
      question: "Apa perbedaan utama antara antarmuka CLI (Terminal) dan GUI (Aplikasi)?",
      options: [
        "CLI memakai perintah teks langsung yang presisi; GUI memakai tombol, menu, dan jendela visual",
        "CLI hanya untuk bermain game, GUI hanya untuk mengetik surat",
        "GUI tidak bisa dipakai di Windows",
        "CLI tidak membutuhkan listrik",
      ],
      correctIndex: 0,
      explanation:
        "Keduanya adalah cara memberi instruksi ke alat AI. Banyak alat modern kini menyediakan versi CLI maupun aplikasi desktop GUI.",
    },
    {
      id: "s4-q3",
      question: "Dalam ekosistem AI Agent, apa fungsi dari berkas 'Skill' (atau file aturan proyek)?",
      options: [
        "Menambah kapasitas RAM fisik laptop",
        "Menyimpan SOP kerja baku agar agent mengulang standar kualitas yang sama secara konsisten",
        "Menggantikan koneksi Wi-Fi",
        "Mengubah tampilan wallpaper komputer",
      ],
      correctIndex: 1,
      explanation:
        "Skill bekerja seperti buku SOP bagi asisten: sekali ditulis jelas, agent bisa mengulang format dan aturan yang sama.",
    },
    {
      id: "s4-q4",
      question: "Aturan keselamatan terpenting saat menjalankan AI Agent di laptop adalah...",
      options: [
        "Langsung klik 'Setuju Semua' tanpa membaca agar cepat selesai",
        "Menjalankan agent langsung di folder sistem utama komputer",
        "Membaca setiap permintaan izin sebelum menyetujui perubahan atau penghapusan file, dan bekerja di folder proyek khusus",
        "Mematikan antivirus dan menghapus seluruh backup",
      ],
      correctIndex: 2,
      explanation:
        "Karena agent memiliki akses langsung ke file, bekerja di folder terpisah, membaca dialog izin, dan menyimpan cadangan adalah kebiasaan wajib.",
    },
    {
      id: "s4-q5",
      question: "Mengapa di Sesi 4 kita mengecek RAM, prosesor, dan sisa ruang disk laptop lebih dulu?",
      options: [
        "Untuk pamer spesifikasi laptop di grup kelas",
        "Agar tahu apakah perangkat nyaman untuk memasang alat Jalur B atau lebih efektif bertahan di Jalur A",
        "Karena semua chatbot web butuh RAM 32 GB",
        "Supaya baterai laptop tidak habis",
      ],
      correctIndex: 1,
      explanation:
        "Mengecek perangkat sejak awal mencegah error instalasi dan membantu Anda memilih jalur belajar yang paling lancar.",
    },
  ],
  5: [
    {
      id: "s5-q1",
      question: "Urutan alur 6 langkah yang tepat untuk menyusun dokumen final dengan AI adalah...",
      options: [
        "Ekspor PDF, sebarkan, lalu baru cek fakta",
        "Siapkan bahan, susun draf (P4/P5), ekstrak tabel fakta (P6), cek sumber asli, audit mutu (P7), lalu rapikan dan simpan PDF",
        "Buat draf, hapus catatan asli, lalu bagikan ke media sosial",
        "Cetak kertas kosong baru buka chatbot",
      ],
      correctIndex: 1,
      explanation:
        "Hasil yang rapi lahir dari alur disiplin: draf, verifikasi manual, audit mutu, lalu ekspor PDF.",
    },
    {
      id: "s5-q2",
      question: "Apa tugas utama Prompt Kontrol Kualitas (P7) pada Sesi 5?",
      options: [
        "Menulis ulang seluruh isi dokumen sesuka AI tanpa memberi tahu kita",
        "Mendaftar temuan seperti kalimat bertele-tele, nama tidak konsisten, atau klaim tanpa sumber tanpa mengubah isi secara diam-diam",
        "Menerjemahkan dokumen ke 10 bahasa asing",
        "Menambahkan opini pribadi AI di akhir dokumen",
      ],
      correctIndex: 1,
      explanation:
        "P7 bekerja sebagai editor pemeriksa yang memberi daftar temuan dan alasan. Keputusan revisi tetap ada di tangan Anda.",
    },
    {
      id: "s5-q3",
      question: "Sebelum mengekspor dokumen final ke PDF dan membagikannya, tanda apa yang wajib sudah bersih?",
      options: [
        "Tanda titik dan koma",
        "Tanda [PERIKSA] dan [SUMBER: CARI]",
        "Judul bab dan nomor halaman",
        "Nama penulis dokumen",
      ],
      correctIndex: 1,
      explanation:
        "Jika masih ada [PERIKSA] atau [SUMBER: CARI], artinya ada bagian yang belum diverifikasi sehingga dokumen belum siap dibagikan.",
    },
    {
      id: "s5-q4",
      question: "Mengapa kita perlu membuka dan memeriksa seluruh halaman PDF hasil ekspor sebelum mengirimnya?",
      options: [
        "Untuk memastikan tata letak rapi, tabel tidak terpotong aneh, dan teks terbaca jelas di HP maupun laptop",
        "Hanya untuk menambah jumlah klik file",
        "Karena file PDF otomatis terhapus jika tidak dibuka",
        "Agar ukuran file menjadi 100 MB",
      ],
      correctIndex: 0,
      explanation:
        "Masalah tata letak sering baru terlihat setelah diekspor ke PDF, misalnya tabel terpotong antarhalaman.",
    },
    {
      id: "s5-q5",
      question: "Apa etika penting sebelum membagikan ringkasan rapat atau materi pembicara ke publik?",
      options: [
        "Langsung unggah ke semua grup demi viral",
        "Memastikan izin pemilik materi jelas dan tidak ada data pribadi atau rahasia yang ikut terbawa",
        "Menghapus nama pembicara asli dan mengganti dengan nama sendiri",
        "Menambahkan judul sensasional yang tidak ada di materi",
      ],
      correctIndex: 1,
      explanation:
        "Menghormati hak cipta, izin distribusi, dan privasi pihak lain adalah standar utama pemakaian AI yang bertanggung jawab.",
    },
  ],
  6: [
    {
      id: "s6-q1",
      question: "Saat memakai Prompt P8 untuk membuat kartu belajar (flashcard) atau soal latihan dari dokumen Anda, aturan utamanya adalah...",
      options: [
        "Biarkan AI menambah materi dari luar dokumen sebanyak mungkin",
        "Pastikan setiap kartu atau soal bisa ditunjukkan dasarnya di teks sumber yang sudah terverifikasi",
        "Jangan pernah membaca kunci jawabannya",
        "Buat 100 soal sekaligus dari teks 1 paragraf",
      ],
      correctIndex: 1,
      explanation:
        "Membatasi AI pada teks sumber yang sudah dicek menjaga akurasi materi belajar dan mencegah jawaban melenceng.",
    },
    {
      id: "s6-q2",
      question: "Dalam Kartu Ide Usaha (P9), bagaimana kita seharusnya memperlakukan perkiraan harga dan modal?",
      options: [
        "Sebagai jaminan pasti keuntungan bulan depan",
        "Sebagai dugaan (asumsi) sementara sampai diuji langsung ke calon pelanggan nyata",
        "Sebagai data resmi yang tidak boleh diubah",
        "Sebagai alasan untuk langsung mengajukan pinjaman besar",
      ],
      correctIndex: 1,
      explanation:
        "Semua angka di atas kertas masih berupa asumsi sampai ada respons nyata dari calon pembeli.",
    },
    {
      id: "s6-q3",
      question: "Mengapa Prompt P11 ('Cari 5 alasan paling mungkin ide ini gagal') sangat penting sebelum mulai?",
      options: [
        "Untuk membuat kita patah semangat dan berhenti berusaha",
        "Untuk melawan sifat AI yang suka memuji dan menemukan titik rawan agar bisa diuji murah sejak awal",
        "Agar AI menulis proposal pinjaman bank",
        "Supaya kita meniru bisnis orang lain 100%",
      ],
      correctIndex: 1,
      explanation:
        "Meminta kritik jujur membantu Anda menghemat waktu dan modal dengan menguji risiko terbesar sejak hari pertama.",
    },
    {
      id: "s6-q4",
      question: "Apa target utama dari Rencana Uji 7 Hari (P10)?",
      options: [
        "Langsung membuka kantor dan merekrut 10 karyawan",
        "Belajar dari umpan balik 3 sampai 5 calon pelanggan nyata dengan modal sekecil mungkin (maksimal 30 menit per hari)",
        "Menghabiskan anggaran iklan sebesar mungkin dalam seminggu",
        "Menunggu sampai semua fitur sempurna selama 1 tahun",
      ],
      correctIndex: 1,
      explanation:
        "Validasi cepat 7 hari bertujuan mencari tahu apakah masalahnya benar-benar dirasakan calon pelanggan sebelum Anda keluar modal besar.",
    },
    {
      id: "s6-q5",
      question: "Jika sebuah ide usaha menyangkut aturan hukum, kontrak, pajak, atau izin resmi, langkah yang benar adalah...",
      options: [
        "Cukup percaya 100% pada jawaban chatbot",
        "Gunakan AI untuk menyiapkan daftar pertanyaan, lalu cek kepastiannya ke ahli atau aturan resmi yang berlaku",
        "Abaikan semua perizinan selama masih kecil",
        "Masukkan seluruh KTP dan kontrak klien ke AI gratis",
      ],
      correctIndex: 1,
      explanation:
        "AI membantu menyusun pertanyaan yang tajam, tetapi kepastian hukum, kontrak, dan izin wajib dikonfirmasi ke pihak berwenang atau konsultan terkait.",
    },
  ],
};
