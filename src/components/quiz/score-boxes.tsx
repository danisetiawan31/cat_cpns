import { cn } from "cn";
import { CheckIcon, MinusIcon, XIcon } from "lucide-react";

type Props = { correct: number; wrong: number; empty: number; emptyLabel: string };

// Tiga kotak jumlah di halaman hasil.
export function ScoreBoxes({ correct, wrong, empty, emptyLabel }: Props) {
  const counts = [
    { label: "Benar", value: correct, icon: CheckIcon, tone: "text-success" },
    { label: "Salah", value: wrong, icon: XIcon, tone: "text-destructive" },
    { label: emptyLabel, value: empty, icon: MinusIcon, tone: "text-muted-foreground" },
  ];

  return (
    <dl className="grid grid-cols-3 gap-2">
      {counts.map((item) => (
        <div key={item.label} className="flex flex-col-reverse items-center gap-1 rounded-xl border bg-card px-2 py-3">
          <dt className={cn("flex items-center gap-1 text-xs font-semibold", item.tone)}>
            <item.icon className="size-3.5 shrink-0" aria-hidden /> {item.label}
          </dt>
          <dd className="text-2xl font-bold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
