import { cn } from "cn";
import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Tombol "Ragu-ragu" berbentuk kotak centang, supaya keadaannya terlihat. */
export function DoubtButton({ checked, onToggle }: { checked: boolean; onToggle: () => void }) {
  return (
    <Button
      variant="outline"
      aria-pressed={checked}
      onClick={onToggle}
      className="gap-2 max-sm:flex-1 aria-pressed:border-amber-500 aria-pressed:bg-warm-soft aria-pressed:text-warm-foreground"
    >
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded border-[1.5px] border-slate-500 bg-background",
          checked && "border-warm-foreground bg-warm",
        )}
        aria-hidden
      >
        {checked && <CheckIcon className="size-3" />}
      </span>
      Ragu-ragu
    </Button>
  );
}
