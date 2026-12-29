"use client";

import { usePathname } from "next/navigation";
import { buildWhatsAppUrl, CLASS_CONFIG } from "@/data/classConfig";

function getContextualMessage(pathname: string): string {
  if (pathname.startsWith("/kelas")) {
    return `Halo ${CLASS_CONFIG.instructor.name}, saya sedang membuka Portal Belajar ${CLASS_CONFIG.brandName} dan ingin bertanya seputar materi atau praktik kelas.`;
  }
  if (pathname.startsWith("/program")) {
    return `Halo ${CLASS_CONFIG.instructor.name}, saya sedang melihat detail kelas di ${CLASS_CONFIG.brandName} dan ingin bertanya sebelum mendaftar.`;
  }
  return `Halo ${CLASS_CONFIG.instructor.name}, saya melihat halaman ${CLASS_CONFIG.brandName} dan ingin bertanya seputar kelas Notulensi dengan Agen AI atau kelas lainnya.`;
}

export function FloatingWhatsAppButton() {
  const pathname = usePathname() || "/";

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const href = buildWhatsAppUrl(getContextualMessage(pathname));

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat ${CLASS_CONFIG.instructor.name} via WhatsApp`}
      className="group fixed bottom-4 right-4 z-40 inline-flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-wa sm:bottom-5 sm:right-5 print:hidden"
    >
      <span className="hidden rounded-full border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground shadow-md transition-colors group-hover:border-brand-wa/50 sm:inline-flex whitespace-nowrap">
        Chat {CLASS_CONFIG.instructor.name}
      </span>
      <span className="flex h-13 w-13 items-center justify-center rounded-full bg-brand-wa text-white shadow-lg shadow-brand-wa/35 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:bg-brand-wa-hover sm:h-14 sm:w-14">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12.04 2a9.94 9.94 0 0 0-8.46 15.17L2 22l4.98-1.31A9.94 9.94 0 1 0 12.04 2zm5.79 14.13c-.24.67-1.4 1.29-1.93 1.37-.49.07-1.12.1-1.81-.11-.42-.13-.95-.31-1.63-.61-2.86-1.24-4.73-4.13-4.87-4.32-.14-.19-1.16-1.55-1.16-2.95 0-1.4.73-2.09.99-2.38.26-.28.57-.36.76-.36h.54c.17 0 .41-.07.64.49.24.57.81 1.97.88 2.11.07.14.12.31.02.5-.09.19-.14.31-.28.48-.14.17-.3.38-.42.51-.14.14-.29.29-.12.57.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.45.12.62-.07.17-.19.71-.83.9-1.11.19-.29.38-.24.64-.14.26.09 1.66.78 1.95.92.28.14.47.21.54.33.07.12.07.69-.17 1.36z" />
        </svg>
      </span>
    </a>
  );
}
