import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";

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
  title: "Kelas AI Praktis Bersama Kang Aris",
  description:
    "Pelatihan AI interaktif 6 sesi (Full Online, mulai 5 Januari 2027) bersama Kang Aris. Belajar dari nol sampai mahir memberi perintah, menyusun notulensi rapat, mengenal AI Agent, dan menguji ide usaha secara realistis.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    title: "Kelas AI Praktis, Mulai 5 Januari 2027 (Full Online)",
    description:
      "6 sesi praktik langsung bersama Kang Aris. Bisa diikuti lewat HP maupun laptop, lengkap dengan simulator prompt, kuis interaktif, dan pendampingan 4 minggu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kelas AI Praktis Bersama Kang Aris",
    description:
      "Mulai 5 Januari 2027, Full Online, 6 Sesi x 90 Menit. Daftar langsung lewat WhatsApp 0812-1683-7699.",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("kelas-ai-theme-v1");var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
