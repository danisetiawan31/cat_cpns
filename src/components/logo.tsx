import { cn } from "cn";
import { CheckIcon } from "lucide-react";

export function Logo({ round = false }: { round?: boolean }) {
  return (
    <p className={cn("flex items-center text-lg font-bold whitespace-nowrap", round ? "gap-2.5 text-base font-extrabold tracking-tight" : "gap-2.5")}>
      <span
        className={cn(
          "flex items-center justify-center bg-linear-to-br from-primary to-[#4f46e5] text-white",
          round ? "size-8 rounded-full" : "size-8 rounded-lg",
        )}
      >
        <CheckIcon className={cn("size-5", round && "size-4 stroke-3")} aria-hidden />
      </span>
      <span>
        Latihan <span className="text-primary">CAT</span>
      </span>
    </p>
  );
}
