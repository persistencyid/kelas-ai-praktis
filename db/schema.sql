CREATE TABLE IF NOT EXISTS batches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  seat_total INTEGER NOT NULL DEFAULT 30,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE SEQUENCE IF NOT EXISTS reg_code_b1_seq START 1;

CREATE TABLE IF NOT EXISTS registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id TEXT NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  access_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  city TEXT NOT NULL,
  occupation TEXT NOT NULL DEFAULT '',
  selected_path TEXT NOT NULL CHECK (selected_path IN ('A', 'B')),
  device TEXT NOT NULL DEFAULT '',
  experience TEXT NOT NULL DEFAULT '',
  goal TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  admin_note TEXT NOT NULL DEFAULT '',
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (batch_id, whatsapp)
);

CREATE INDEX IF NOT EXISTS idx_registrations_batch_status
  ON registrations (batch_id, status);

CREATE INDEX IF NOT EXISTS idx_registrations_created_at
  ON registrations (created_at DESC);

ALTER TABLE batches ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE batches ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT '';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS subtitle TEXT NOT NULL DEFAULT '';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Umum';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS audience TEXT NOT NULL DEFAULT 'Umum & Pemula';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'open';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE batches ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 100;
ALTER TABLE batches ADD COLUMN IF NOT EXISTS start_date_full TEXT NOT NULL DEFAULT 'Selasa, 5 Januari 2027';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS format TEXT NOT NULL DEFAULT 'Full Online';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS platform TEXT NOT NULL DEFAULT 'Live via Zoom / Google Meet';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS schedule_detail TEXT NOT NULL DEFAULT '6 Sesi x 90 Menit, plus pendampingan 4 minggu';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS fee_note TEXT NOT NULL DEFAULT '';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS packages JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE batches ADD COLUMN IF NOT EXISTS highlights JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE batches ADD COLUMN IF NOT EXISTS syllabus JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE batches ADD COLUMN IF NOT EXISTS show_interactive_demo BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE batches ADD COLUMN IF NOT EXISTS ebook_url TEXT NOT NULL DEFAULT '';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS community_wa_url TEXT NOT NULL DEFAULT '';
ALTER TABLE batches ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE UNIQUE INDEX IF NOT EXISTS idx_batches_slug_unique
  ON batches (slug) WHERE slug IS NOT NULL;

ALTER TABLE registrations ADD COLUMN IF NOT EXISTS package_id TEXT NOT NULL DEFAULT 'zoom-ebook';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS package_name TEXT NOT NULL DEFAULT 'Kelas Live Zoom + Ebook';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS package_price TEXT NOT NULL DEFAULT 'IDR 49K';

INSERT INTO batches (id, name, start_date, seat_total, is_open)
VALUES ('batch-1-2027', 'Batch 1', '5 Januari 2027', 30, TRUE)
ON CONFLICT (id) DO NOTHING;

UPDATE batches
SET
  slug = 'notulensi-agen-ai',
  title = 'Implementasi Notulensi dengan Agen AI',
  subtitle = 'Ubah rekaman atau transkrip rapat berantakan menjadi keputusan jelas, tabel penanggung jawab, dan PDF siap kirim dengan standar cek fakta.',
  category = 'Kantor & Tim',
  audience = 'Karyawan, Admin, Sekretaris, Pengurus Tim',
  status = 'open',
  is_featured = TRUE,
  sort_order = 1,
  start_date = '5 Januari 2027',
  start_date_full = 'Selasa, 5 Januari 2027',
  format = 'Full Online',
  platform = 'Live via Zoom / Google Meet',
  schedule_detail = '1 Sesi Intensif (120 Menit Teori & Praktek) + Grup WA Komunitas',
  fee_note = 'Paket Ebook mandiri tidak mengurangi kuota 30 kursi ruang Zoom Batch 1.',
  show_interactive_demo = TRUE,
  packages = '[{"id":"zoom-ebook","name":"Kelas Live Zoom + Ebook","badge":"Paling Populer","description":"1 sesi live 120 menit teori dan praktek bersama Kang Aris, akses portal belajar, sertifikat, dan Grup WA Komunitas.","originalPrice":"IDR 99K","promoPrice":"IDR 49K","promoNote":"Hemat 50%","features":["1 sesi live intensif via Zoom (120 menit teori dan praktek)","Ebook panduan lengkap notulensi AI dan 11 template prompt siap salin","Akses penuh Portal Belajar (30 soal kuis, simulator, sertifikat)","Akses Grup WA Komunitas untuk diskusi dan tanya jawab","Bisa lewat HP (Jalur A) atau Laptop + AI Agent (Jalur B)"],"ctaLabel":"Pilih Kelas Zoom + Ebook","isRecommended":true,"consumesSeat":true,"isActive":true},{"id":"ebook-only","name":"Download Ebook Saja","badge":"Belajar Mandiri","description":"Cocok untuk belajar sesuai waktu luang lewat panduan PDF lengkap tanpa sesi Zoom.","originalPrice":"IDR 60K","promoPrice":"IDR 29K","promoNote":"Hemat 51%","features":["Ebook panduan lengkap notulensi dan AI praktis (PDF siap unduh)","11 kerangka prompt siap pakai untuk rapat dan dokumen kerja","Daftar periksa 8 poin keamanan data dan cek fakta AI","Bisa dibaca kapan saja di HP maupun laptop"],"ctaLabel":"Pilih Download Ebook","isRecommended":false,"consumesSeat":false,"isActive":true}]'::jsonb,
  highlights = '["Menyusun notulensi rapat 1 halaman lengkap dengan keputusan dan tabel PIC","Rumus prompt 5 baris agar AI tidak mengarang angka, nama, atau tenggat","Mengolah transkrip panjang di akun chatbot gratis secara bertahap","Pengenalan alur AI Agent opsional untuk pengguna laptop","Checklist 8 poin keamanan data kerja sebelum mengirim hasil ke tim"]'::jsonb,
  syllabus = '[{"title":"Tahap 1 (15 Menit): Pondasi Aman & Privasi Data","summary":"Setup akun AI gratis, aturan privasi rapat, dan cara menyamarkan data sensitif."},{"title":"Tahap 2 (20 Menit): Rumus Prompt 5 Baris","summary":"Mengubah teks mentah menjadi ringkasan terarah dengan penanda [PERIKSA]."},{"title":"Tahap 3 (25 Menit): Praktek Notulensi Rapat & Cek Fakta","summary":"Menyusun daftar keputusan, penanggung jawab, dan cek ulang ke transkrip asli."},{"title":"Tahap 4 (20 Menit): Jalur HP vs Laptop + Agen AI","summary":"Memilih alat paling nyaman dan memahami alur kerja Agent AI opsional."},{"title":"Tahap 5 (20 Menit): Dokumen PDF Siap Kirim","summary":"Merapikan tata letak laporan rapat dan audit 8 poin kualitas dokumen."},{"title":"Tahap 6 (20 Menit): Uji Alur Kerja & Grup WA Komunitas","summary":"Membangun kebiasaan kerja rutin dan diskusi lanjutan di Grup WA Komunitas."}]'::jsonb,
  updated_at = NOW()
WHERE id = 'batch-1-2027';

INSERT INTO batches (
  id, slug, name, title, subtitle, category, audience, status,
  is_featured, sort_order, start_date, start_date_full, format, platform,
  schedule_detail, seat_total, is_open, fee_note, packages, highlights,
  syllabus, show_interactive_demo
)
VALUES (
  'dasar-ai-agent',
  'dasar-ai-agent',
  'Batch Awal',
  'Pengenalan Dasar AI sampai Setup Agent AI',
  'Untuk pemula total yang ingin memahami AI dari nol, mahir memberi perintah, hingga memasang Agent AI pertama secara aman di laptop.',
  'Pemula & Umum',
  'Pemula, Mahasiswa, Freelancer, Umum',
  'coming_soon',
  FALSE,
  2,
  'Segera diumumkan',
  'Jadwal Batch 1 segera diumumkan',
  'Full Online',
  'Live via Zoom / Google Meet',
  'Jadwal dan durasi diumumkan saat pendaftaran dibuka',
  30,
  TRUE,
  'Masuk daftar tunggu untuk mendapatkan info jadwal pertama dan harga awal.',
  '[]'::jsonb,
  '["Memahami cara kerja chatbot AI tanpa bahasa teknis rumit","Menulis perintah yang jelas agar hasil langsung bisa dipakai","Mengenal perbedaan chatbot biasa dengan AI Agent di laptop","Panduan langkah demi langkah setup Agent AI pertama yang aman"]'::jsonb,
  '[{"title":"Modul 1: Peta Alat AI Gratis","summary":"Memilih platform AI sesuai kebutuhan menulis, merangkum, dan riset harian."},{"title":"Modul 2: Kebiasaan Cek Fakta & Privasi","summary":"Menghindari jawaban halusinasi serta melindungi data pribadi."},{"title":"Modul 3: Pengenalan AI Agent","summary":"Cara Agent membaca file folder kerja dan menjalankan instruksi bertahap."},{"title":"Modul 4: Praktik Setup Agent Pertama","summary":"Instalasi, pengujian tugas sederhana, dan batasan keamanan."}]'::jsonb,
  FALSE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO batches (
  id, slug, name, title, subtitle, category, audience, status,
  is_featured, sort_order, start_date, start_date_full, format, platform,
  schedule_detail, seat_total, is_open, fee_note, packages, highlights,
  syllabus, show_interactive_demo
)
VALUES (
  'ai-asn-profesional',
  'ai-asn-profesional',
  'Batch Awal',
  'Kelas AI untuk ASN & Profesional',
  'Bantu penyusunan draf surat dinas, telaah dokumen panjang, rekap laporan berkala, dan etika kerahasiaan data instansi.',
  'Kantor & ASN',
  'ASN, Staf Administrasi, Manajer, Profesional',
  'coming_soon',
  FALSE,
  3,
  'Segera diumumkan',
  'Jadwal Batch 1 segera diumumkan',
  'Full Online',
  'Live via Zoom / Google Meet',
  'Jadwal dan durasi diumumkan saat pendaftaran dibuka',
  30,
  TRUE,
  'Masuk daftar tunggu untuk mendapatkan info jadwal pertama dan harga awal.',
  '[]'::jsonb,
  '["Menyusun draf surat resmi, nota dinas, dan ringkasan eksekutif lebih cepat","Menelaah poin penting dari dokumen PDF regulasi atau laporan panjang","Menyamarkan data sensitif dan menjaga kepatuhan privasi instansi","Menyiapkan bahan paparan rapat yang ringkas dan mudah diverifikasi"]'::jsonb,
  '[{"title":"Modul 1: Batas Aman Data Instansi","summary":"Apa yang boleh dan dilarang dimasukkan ke layanan AI publik."},{"title":"Modul 2: Administrasi & Surat Resmi","summary":"Kerangka prompt draf surat, telaah staf, dan komunikasi formal."},{"title":"Modul 3: Telaah Dokumen Panjang","summary":"Merangkum laporan tebal dan membandingkan poin perubahan."},{"title":"Modul 4: Paparan & Pelaporan Berkala","summary":"Mengubah catatan kerja menjadi poin presentasi yang terukur."}]'::jsonb,
  FALSE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO batches (
  id, slug, name, title, subtitle, category, audience, status,
  is_featured, sort_order, start_date, start_date_full, format, platform,
  schedule_detail, seat_total, is_open, fee_note, packages, highlights,
  syllabus, show_interactive_demo
)
VALUES (
  'ai-orang-tua',
  'ai-orang-tua',
  'Batch Awal',
  'Kelas AI untuk Orang Tua',
  'Panduan hangat dan praktis bagi ayah serta ibu untuk mendampingi anak belajar kritis, kreatif, dan aman di era AI.',
  'Keluarga',
  'Orang Tua, Wali Murid, Pendidik Rumah',
  'coming_soon',
  FALSE,
  4,
  'Segera diumumkan',
  'Jadwal Batch 1 segera diumumkan',
  'Full Online',
  'Live via Zoom / Google Meet',
  'Jadwal dan durasi diumumkan saat pendaftaran dibuka',
  30,
  TRUE,
  'Masuk daftar tunggu untuk mendapatkan info jadwal pertama dan harga awal.',
  '[]'::jsonb,
  '["Cara sederhana menjelaskan batas dan cara kerja AI kepada anak","Membuat latihan soal, kuis, dan cerita edukatif sesuai usia","Menyusun kesepakatan layar, privasi, dan etika tugas sekolah di rumah","Mengenali tanda anak mulai terlalu bergantung pada jawaban AI"]'::jsonb,
  '[{"title":"Modul 1: Mengenal AI dengan Tenang","summary":"Apa yang benar-benar membantu anak dan mana yang perlu diawasi."},{"title":"Modul 2: Teman Belajar Kreatif","summary":"Prompt praktis untuk menemani anak memahami pelajaran tanpa menyontek."},{"title":"Modul 3: Kesepakatan Rumah & Privasi","summary":"Melindungi identitas anak dan membangun kebiasaan berpikir kritis."}]'::jsonb,
  FALSE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO batches (
  id, slug, name, title, subtitle, category, audience, status,
  is_featured, sort_order, start_date, start_date_full, format, platform,
  schedule_detail, seat_total, is_open, fee_note, packages, highlights,
  syllabus, show_interactive_demo
)
VALUES (
  'editing-video-tanpa-komputer-canggih',
  'editing-video-tanpa-komputer-canggih',
  'Batch Awal',
  'Kelas Editing Video Tanpa Komputer Canggih',
  'Belajar merakit, memotong, memberi subtitle, dan merapikan video siap tayang cukup lewat HP, browser, atau laptop standar dengan bantuan alur AI.',
  'Konten & Kreator',
  'Kreator Pemula, UMKM, Guru, Admin Sosmed',
  'coming_soon',
  FALSE,
  5,
  'Segera diumumkan',
  'Jadwal Batch 1 segera diumumkan',
  'Full Online',
  'Live via Zoom / Google Meet',
  'Jadwal dan durasi diumumkan saat pendaftaran dibuka',
  30,
  TRUE,
  'Masuk daftar tunggu untuk mendapatkan info jadwal pertama dan harga awal.',
  '[]'::jsonb,
  '["Menyusun alur naskah singkat dan hook video yang jelas sebelum merekam","Memotong dan merapikan klip di HP atau browser ringan tanpa PC spek tinggi","Membuat subtitle otomatis yang rapi, akurat, dan mudah dibaca di layar HP","Alur ekspor cepat siap unggah ke Reels, TikTok, dan YouTube Shorts"]'::jsonb,
  '[{"title":"Modul 1: Persiapan Materi & Naskah Singkat","summary":"Menentukan tujuan video, struktur pembuka, dan pengambilan klip yang bersih."},{"title":"Modul 2: Edit & Potong Klip di Perangkat Standar","summary":"Teknik merangkai klip, pacing, dan transisi rapi lewat HP atau browser."},{"title":"Modul 3: Subtitle Otomatis & Audio Jernih","summary":"Menghasilkan teks subtitle cepat dan merapikan suara tanpa software berat."},{"title":"Modul 4: Paket Ekspor Siap Tayang","summary":"Menyesuaikan rasio layar, ukuran file, dan checklist kualitas sebelum unggah."}]'::jsonb,
  FALSE
)
ON CONFLICT (id) DO NOTHING;
