import { FlagIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Tombol "Ragu-ragu" yang menyala kuning saat soalnya ditandai. */
export function DoubtButton({ checked, onToggle }: { checked: boolean; onToggle: () => void }) {
  return (
    <Button
      variant="outline"
      aria-pressed={checked}
      onClick={onToggle}
      className="gap-2 rounded-full px-4.5 font-semibold max-sm:flex-1 aria-pressed:border-amber-600 aria-pressed:bg-warm-soft aria-pressed:text-amber-800"
    >
      <FlagIcon aria-hidden />
      Ragu-ragu
    </Button>
  );
}
