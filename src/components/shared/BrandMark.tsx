import { Sparkles } from "lucide-react";
import { CLASS_CONFIG } from "@/data/classConfig";

interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-ink text-white shadow-xs ring-1 ring-white/10">
        <span className="text-xs font-bold tracking-tight">KA</span>
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-white ring-2 ring-background"
        >
          <Sparkles className="h-2 w-2" />
        </span>
      </span>
      {!compact && (
        <span className="flex flex-col text-left whitespace-nowrap">
          <span className="text-sm font-bold leading-none tracking-tight text-foreground">
            {CLASS_CONFIG.brandName}
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
            Bersama {CLASS_CONFIG.instructor.name}
          </span>
        </span>
      )}
    </span>
  );
}
