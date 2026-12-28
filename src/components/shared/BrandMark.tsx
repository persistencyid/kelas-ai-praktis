import { CLASS_CONFIG } from "@/data/classConfig";

interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-xs font-extrabold tracking-tight text-primary-foreground shadow-xs">
        pI
      </span>
      {!compact && (
        <span className="flex flex-col text-left whitespace-nowrap">
          <span className="font-heading text-[15px] font-bold leading-none tracking-tight text-foreground">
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
