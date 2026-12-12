import { cn } from "cn";
import { InfoIcon, LockIcon } from "lucide-react";

const notes = [
  {
    title: "Bukan kisi-kisi resmi",
    body: "Topik disusun dari Perpres 95/2018 dan Permen PANRB 17/2023, dan akan disesuaikan bila materi resmi terbit.",
    icon: InfoIcon,
    tile: "bg-amber-700",
    soft: "bg-orange-50",
  },
  {
    title: "Riwayatmu tetap di perangkatmu",
    body: "Nilai tryout disimpan di browser ini saja. Tidak ada akun dan tidak ada data diri yang diminta.",
    icon: LockIcon,
    tile: "bg-success",
    soft: "bg-success-soft",
  },
];

export function NotesSection() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-5 pt-10 pb-10 md:grid-cols-2 md:gap-6 md:px-6 md:pt-14 md:pb-16">
      {notes.map(({ title, body, icon: Icon, tile, soft }) => (
        <div key={title} className={cn("flex gap-3.5 rounded-2xl p-4.5", soft)}>
          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl text-white", tile)} aria-hidden>
            <Icon className="size-5" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-bold">{title}</h2>
            <p className="text-sm text-slate-700">{body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
