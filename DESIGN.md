# DESIGN.md — Kelas AI Praktis Visual System

## Aesthetic Direction
- **Identity:** Modern Studio Academy (Obsidian & Electric Cobalt) untuk audiens umum non-teknis.
- **Modes:** Mendukung **Light Mode** (kanvas terang `#fafbfc`, kartu `#ffffff`) dan **Dark Mode** (`#090d16`, kartu `#111827`) dengan kontras WCAG AA+ dan toggle langsung di header.
- **Surface Discipline:** Tanpa background grid-line dekoratif (lolos `impeccable detect`), tanpa outer neon glow, mengandalkan kontras tipografi, ruang kosong terukur, dan garis pemisah tipis (`border-border`).

## Palette Tokens (`src/app/globals.css`)
- **Canvas:** `#fafbfc` (light) / `#090d16` (dark)
- **Ink:** `#0c111d` (light) / `#f8fafc` (dark)
- **Primary Accent (locked):** `#1d4ed8` (light) / `#3b82f6` (dark) — Cobalt Blue
- **Semantic Success:** `#059669` / `#10b981` (lulus kuis, status terverifikasi)
- **Semantic Caution:** `#d97706` / `#f59e0b` (stiker `[PERIKSA]`, mode mentor)
- **Semantic Alert:** `#e11d48` / `#f43f5e` (halusinasi, error PIN/form)

## Typography
- **Primary Sans:** `Plus Jakarta Sans` (weights 400, 500, 600, 700 — cap di bold, tanpa ultra-black 900)
- **Monospace:** `Geist Mono` (khusus blok prompt, perintah terminal, dan angka progres/kode)
- **Heading Discipline:** `text-wrap: balance` pada `h1–h3`, Hero H1 maksimal 2 baris di desktop, maksimal 3 eyebrow uppercase di seluruh halaman `/`.

## Component & Motion Rules
- **Consistent Primary CTA:** Label primer diseragamkan menjadi `Daftar Batch 1` di header, hero, dan footer.
- **Shape Consistency:** Tombol & input `rounded-xl` (`12px`), kartu `rounded-2xl` (`16px`), badge `rounded-full`.
- **Modals:** Menggunakan elemen native `<dialog>` (`showModal()`, `overscroll-behavior: contain`).
- **Motion & Accessibility:** Hanya menganimasikan `transform` dan `opacity`, menghormati `prefers-reduced-motion`, dan menyediakan kontrol Jeda/Putar pada marquee footer.
