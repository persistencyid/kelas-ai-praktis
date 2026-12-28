"use client";

import { useState } from "react";
import { Check, Copy, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PROMPTS } from "@/data/curriculum";
import { copyToClipboard } from "@/lib/download";

export function PromptLibrary() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("semua");
  const [query, setQuery] = useState<string>("");

  const filters = ["semua", "Sesi 1", "Sesi 2", "Sesi 3", "Sesi 5", "Sesi 6"];
  const visiblePrompts = PROMPTS.filter((p) => {
    const matchFilter = filter === "semua" || p.session.includes(filter);
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      p.code.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.prompt.toLowerCase().includes(q);
    return matchFilter && matchQuery;
  });

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <section id="prompt" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Pustaka 11 Prompt Siap Pakai
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ganti bagian{" "}
            <code className="rounded bg-muted px-1 font-mono text-xs">
              [ISI DI SINI]
            </code>
            , tempel ke chatbot Anda, dan selalu cek ulang hasilnya.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Cari prompt..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-8 pl-8 text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <Button
                key={f}
                type="button"
                size="sm"
                variant={filter === f ? "default" : "outline"}
                onClick={() => setFilter(f)}
                className="h-8 text-xs capitalize"
              >
                {f}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {visiblePrompts.map((item) => {
          const isCopied = copiedId === item.id;
          return (
            <Card key={item.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge className="font-mono">{item.code}</Badge>
                    <Badge variant="secondary">{item.session}</Badge>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy(item.id, item.prompt)}
                    className="h-8 gap-1.5 text-xs"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Salin
                      </>
                    )}
                  </Button>
                </div>
                <CardTitle className="mt-2 text-base">{item.title}</CardTitle>
                <CardDescription className="text-xs">
                  <strong>Cek hasilnya:</strong> {item.checkResult}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-800 bg-[#0c111d] p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                  {item.prompt}
                </pre>
              </CardContent>
            </Card>
          );
        })}
        {visiblePrompts.length === 0 && (
          <div className="md:col-span-2 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Prompt dengan kata kunci &ldquo;{query}&rdquo; tidak ditemukan.
          </div>
        )}
      </div>
    </section>
  );
}
