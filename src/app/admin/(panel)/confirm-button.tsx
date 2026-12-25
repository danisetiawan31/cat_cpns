"use client";

import { CheckIcon, Trash2Icon } from "lucide-react";
import { useLayoutEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Props = {
  trigger: ReactNode;
  triggerVariant: "outline" | "danger-soft";
  triggerClassName?: string;
  triggerSize?: "lg";
  disabled?: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant: "default" | "danger-soft";
} & (
  | { action: () => Promise<void>; onConfirm?: never }
  // Dialog ditutup dulu; kemajuannya ditampilkan oleh pemanggil.
  | { onConfirm: () => void; action?: never }
);

function Confirm({ variant, label }: { variant: Props["confirmVariant"]; label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} className="rounded-full px-5">
      {pending ? "Sebentar…" : label}
    </Button>
  );
}

/** Tombol yang menanyakan dulu lewat dialog sebelum menjalankan aksinya. */
export function ConfirmButton({
  trigger,
  triggerVariant,
  triggerClassName,
  triggerSize,
  disabled,
  title,
  description,
  confirmLabel,
  confirmVariant,
  action,
  onConfirm,
}: Props) {
  const [open, setOpen] = useState(false);
  // Next.js mempertahankan keadaan halaman; dialog ditutup saat halamannya ditinggalkan.
  useLayoutEffect(() => () => setOpen(false), []);
  const danger = confirmVariant === "danger-soft";
  const Icon = danger ? Trash2Icon : CheckIcon;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger disabled={disabled} render={<Button variant={triggerVariant} size={triggerSize} className={triggerClassName} />}>
        {trigger}
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="gap-3.5 rounded-3xl p-6 sm:max-w-105">
        <span
          className={`flex size-11 items-center justify-center rounded-full ${danger ? "bg-tint-rose text-ink-rose" : "bg-tint-mint text-ink-mint"}`}
          aria-hidden
        >
          <Icon className="size-5" />
        </span>
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
          <DialogDescription className="text-slate-600">{description}</DialogDescription>
        </div>
        <form action={action} className="flex justify-end gap-2.5">
          <DialogClose render={<Button variant="outline" className="rounded-full px-5" />}>Batal</DialogClose>
          {onConfirm ? (
            <Button
              variant={confirmVariant}
              className="rounded-full px-5"
              onClick={() => {
                setOpen(false);
                onConfirm();
              }}
            >
              {confirmLabel}
            </Button>
          ) : (
            <Confirm variant={confirmVariant} label={confirmLabel} />
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
