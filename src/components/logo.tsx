import { CheckIcon } from "lucide-react";

export function Logo() {
  return (
    <p className="flex items-center gap-2.5 text-lg font-bold">
      <span className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-primary to-[#4f46e5] text-white">
        <CheckIcon className="size-5" aria-hidden />
      </span>
      <span>
        Latihan <span className="text-primary">CAT</span>
      </span>
    </p>
  );
}
