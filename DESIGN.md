# DESIGN.md - persistencyID Visual System (Booking Pass)

## Aesthetic Direction
- **Identity:** Booking Pass Studio (Deep Teal + Burnt Orange) untuk platform pemesanan multi-kelas AI **persistencyID**.
- **Modes:** Light Mode (`#f4faf9` kanvas, `#ffffff` permukaan, `#0f2c2a` teks) dan Dark Mode (`#081514` kanvas, `#0f2120` permukaan, `#ecfdf5` teks) dengan kontras WCAG AA+ dan toggle di header.
- **Surface Discipline:** Tanpa grid-line dekoratif, tanpa kartu bersarang (nested cards), tanpa eyebrow uppercase di atas judul. Pemisahan daftar kelas dan baris paket menggunakan `border-t` / `divide-y`.

## Palette Tokens (`src/app/globals.css`)
- **Primary Brand (Teal):** `#0f766e` (light) / `#14b8a6` (dark)
- **Primary Booking CTA (Burnt Orange):** `#c2410c` (light) / `#ea580c` (dark)
- **Canvas:** `#f4faf9` (light) / `#081514` (dark)
- **Surface:** `#ffffff` (light) / `#0f2120` (dark)
- **Ink:** `#0f2c2a` (light) / `#ecfdf5` (dark)

## Typography
- **Display / Headings:** `Bricolage Grotesque` (500, 600, 700, 800)
- **Body / UI:** `Plus Jakarta Sans` (400, 500, 600, 700)
- **Data / Codes / Prices:** `Geist Mono` + `tabular-nums`

## Layout Principles
- **`/` (Katalog):** Hero Booking Pass asimetris dengan tiket pilih paket harga coret interaktif (`IDR 99K -> 49K` & `IDR 60K -> 29K`) untuk kelas aktif, diikuti daftar *ledger* horizontal untuk semua kelas lain.
- **`/program/?slug=<slug>` (Detail Kelas):** Penjelasan lengkap, silabus, paket harga coret, kuota kursi Zoom live, dan form pendaftaran dual-save terhubung ke Neon Postgres.
- **`/admin/` (Dashboard Mentor):** 2 tab utama (`Pendaftar` dan `Pengaturan Kelas`) untuk mengelola pendaftar, menambah kelas baru, mengubah jadwal, kuota, status, dan harga coret tanpa edit kode.
