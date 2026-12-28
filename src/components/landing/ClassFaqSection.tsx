"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CLASS_CONFIG } from "@/data/classConfig";

export function ClassFaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="max-w-xl space-y-2.5">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
          Pertanyaan yang sering masuk sebelum mendaftar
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
    </section>
  );
}
