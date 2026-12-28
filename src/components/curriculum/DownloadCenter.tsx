"use client";

import { Download, FileText, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DOWNLOAD_RESOURCES } from "@/data/curriculum";
import { downloadTextFile } from "@/lib/download";

interface DownloadCenterProps {
  facilitatorMode: boolean;
  onRequestFacilitatorPin?: () => void;
}

export function DownloadCenter({
  facilitatorMode,
  onRequestFacilitatorPin,
}: DownloadCenterProps) {
  const visibleDownloads = DOWNLOAD_RESOURCES.filter(
    (item) => facilitatorMode || item.category !== "narasumber"
  );

  return (
    <section id="unduhan" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Pusat Unduhan Materi dan Bahan Praktik
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Teks latihan, paket 11 prompt, kamus istilah, dan panduan Jalur HP
            siap diunduh langsung dari browser.
          </p>
        </div>

        {!facilitatorMode && onRequestFacilitatorPin && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRequestFacilitatorPin}
            className="w-fit gap-1.5 text-xs"
          >
            <Lock className="h-3.5 w-3.5" />
            Buka Berkas Khusus Mentor (PIN)
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleDownloads.map((item) => (
          <Card key={item.id} className="flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={
                    item.category === "narasumber" ? "outline" : "secondary"
                  }
                  className="font-mono text-[11px]"
                >
                  {item.fileType}
                </Badge>
                {item.category === "narasumber" && (
                  <Badge className="bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30">
                    Khusus Mentor
                  </Badge>
                )}
              </div>
              <CardTitle className="mt-2 flex items-start gap-2 text-base">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{item.title}</span>
              </CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                {item.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => downloadTextFile(item.filename, item.content)}
                className="w-full gap-2"
              >
                <Download className="h-4 w-4" />
                Unduh {item.filename}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
