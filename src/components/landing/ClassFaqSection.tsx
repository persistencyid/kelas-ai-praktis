"use client";

import { MessageCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buildWhatsAppUrl, CLASS_CONFIG } from "@/data/classConfig";

export function ClassFaqSection() {
  const waHref = buildWhatsAppUrl(
    `Halo ${CLASS_CONFIG.instructor.name}, saya masih bingung pilih paket Zoom + Ebook (IDR 49K) atau Ebook saja (IDR 29K). Boleh minta saran?`
  );

  return (
    <section
      id="faq"
      className="scroll-mt-20 mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="max-w-xl space-y-2.5">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
          FAQ
        </p>
        <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Pertanyaan yang sering ditanya
        </h2>
        <p className="text-sm text-muted-foreground sm:text-base">
          Jawaban singkat soal perangkat, jadwal {CLASS_CONFIG.startDate},
          privasi data kerja, sampai syarat sertifikat.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-card px-5 py-2 sm:px-7">
        <Accordion defaultValue={["faq-1"]}>
          {CLASS_CONFIG.classFaqs.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id}>
              <AccordionTrigger className="py-4 text-sm font-semibold text-foreground hover:no-underline hover:text-primary sm:text-base">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold text-foreground">
            Masih ragu pilih paket Zoom + Ebook atau Ebook saja?
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Tanya singkat ke {CLASS_CONFIG.instructor.name} langsung lewat
            WhatsApp sebelum mendaftar.
          </p>
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-wa px-5 text-sm font-bold text-emerald-950 transition-colors hover:bg-brand-wa-hover active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4" />
          Chat {CLASS_CONFIG.instructor.name} via WA
        </a>
      </div>
    </section>
  );
}
