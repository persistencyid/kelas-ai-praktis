"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { GLOSSARY, THREE_GOLDEN_RULES } from "@/data/curriculum";

export function MiniGlossary() {
  const [query, setQuery] = useState("");

  const filtered = GLOSSARY.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.term.toLowerCase().includes(q) ||
      item.meaning.toLowerCase().includes(q) ||
      item.analogy.toLowerCase().includes(q)
    );
  });

  return (
    <section id="kamus" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Kamus Mini AI
            </h2>
            <Badge variant="secondary" className="font-mono text-xs tabular-nums">
              {GLOSSARY.length} Istilah
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Satu kalimat, satu perumpamaan sederhana. Cari istilah yang belum
            akrab di telinga Anda.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Cari istilah (mis. halusinasi, token)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Three Golden Rules */}
      <div className="grid gap-3 sm:grid-cols-3">
        {THREE_GOLDEN_RULES.map((rule, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-primary/20 bg-secondary/50 p-4 text-sm"
          >
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
              Prinsip #0{idx + 1}
            </span>
            <p className="mt-1 font-medium text-foreground">{rule}</p>
          </div>
        ))}
      </div>

      {/* Glossary Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="max-h-[420px] overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 border-b border-border bg-muted/95 backdrop-blur-sm text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Istilah</th>
                <th className="px-4 py-3 font-semibold">Artinya</th>
                <th className="px-4 py-3 font-semibold hidden md:table-cell">
                  Perumpamaan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((item) => (
                <tr key={item.term} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-semibold text-foreground align-top whitespace-nowrap">
                    {item.term}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground align-top">
                    {item.meaning}
                    <p className="mt-1 text-xs italic text-foreground/75 md:hidden">
                      Ibarat: {item.analogy}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground align-top hidden md:table-cell">
                    {item.analogy}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-8 text-center text-sm text-muted-foreground"
                  >
                    Istilah &ldquo;{query}&rdquo; tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
