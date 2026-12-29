import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  Geist_Mono,
} from "next/font/google";
import { FloatingWhatsAppButton } from "@/components/shared/FloatingWhatsAppButton";
import "./globals.css";

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "persistencyID | Platform Pemesanan Kelas AI Bersama Kang Aris",
  description:
    "Pilih kelas AI praktis bersama Kang Aris: Implementasi Notulensi dengan Agen AI (Batch 1, 5 Januari 2027), Pengenalan Dasar AI sampai Setup Agent AI, Kelas AI untuk ASN & Profesional, dan Kelas AI untuk Orang Tua.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    title: "persistencyID | Kelas AI Praktis Bersama Kang Aris",
    description:
      "Platform pemesanan kelas AI untuk umum, tim kantor, ASN, dan orang tua. Batch 1 Notulensi dengan Agen AI dibuka mulai 5 Januari 2027 (promo IDR 49K Zoom+Ebook / IDR 29K Ebook).",
  },
  twitter: {
    card: "summary_large_image",
    title: "persistencyID | Kelas AI Bersama Kang Aris",
    description:
      "Pilih kelas AI sesuai kebutuhan: Notulensi Agen AI, Dasar AI & Agent, ASN & Profesional, dan Orang Tua.",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("kelas-ai-theme-v1");var d=s!=="light";document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${bricolageGrotesque.variable} ${plusJakartaSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
        <FloatingWhatsAppButton />
      </body>
    </html>
  );
}
