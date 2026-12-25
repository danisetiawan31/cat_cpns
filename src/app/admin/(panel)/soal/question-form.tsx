"use client";

import { cn } from "cn";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { adminCard } from "@/components/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { TopicChoice } from "@/lib/questions/context";
import type { QuestionInput } from "@/lib/questions/import";
import { listHref, type ListFilter } from "@/lib/questions/list";
import { groupByTestType } from "@/lib/topics";
import { saveQuestion } from "./actions";
import { ImageField } from "./image-field";

export type Choices = {
  topics: TopicChoice[];
  sources: { code: string; name: string }[];
};

type Props = Choices & {
  id: string | null;
  question: QuestionInput | null;
  verified: boolean;
  /** Filter daftar asal, dipakai untuk kembali ke sana. */
  filter: ListFilter;
};

const LETTERS = ["A", "B", "C", "D", "E"];
const SCORES = [5, 4, 3, 2, 1];
const bubble = "flex size-10 items-center justify-center rounded-full border-2 border-[#7c8799] bg-card text-sm font-bold text-slate-600";
const field = "rounded-[14px]";
const select = "w-full [&_select]:rounded-[14px] [&_select]:pl-3.5";

export function QuestionForm(props: Props) {
  // Next.js mempertahankan isian saat pindah halaman. Setelah berhasil disimpan,
  // form dibuat ulang (termasuk gambarnya) supaya soal berikutnya mulai dari awal.
  const [round, setRound] = useState(0);
  const submitted = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!submitted.current) return;
      submitted.current = false;
      setRound((value) => value + 1);
    },
    [],
  );

  return <Fields key={round} {...props} onSubmitting={(value) => (submitted.current = value)} />;
}

function Fields({ id, question, verified, filter, topics, sources, onSubmitting }: Props & { onSubmitting: (value: boolean) => void }) {
  const [state, action, pending] = useActionState(saveQuestion.bind(null, id, filter), { error: null });
  // Jumlah gambar yang masih diunggah; selama ada, "Simpan" ditahan supaya gambar tidak tertinggal.
  const [uploading, setUploading] = useState(0);
  const trackUpload = (busy: boolean) => setUploading((count) => count + (busy ? 1 : -1));
  const saving = pending || uploading > 0;
  // Soal TKP tidak punya satu kunci: tiap opsinya diberi skor.
  const [topicCode, setTopicCode] = useState(question?.topic_code ?? "");
  const scored = topics.some((topic) => topic.code === topicCode && topic.scored);

  // Ditolak: isiannya masih dipakai, jangan dibuat ulang.
  useEffect(() => {
    if (state.error) onSubmitting(false);
  }, [state, onSubmitting]);

  // Bukan <form action={...}>: cara itu mengosongkan isian setelah dikirim,
  // padahal isian harus tetap ada bila ditolak.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Tombol yang ditekan ikut dikirim: "Simpan" atau "Simpan dan verifikasi".
    const formData = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    onSubmitting(true);
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={submit} className="grid gap-4.5 lg:grid-cols-[minmax(0,1fr)_18.75rem] lg:items-start">
      {/* Enter memakai tombol kirim pertama: harus "Simpan", bukan verifikasi. */}
      <button type="submit" className="sr-only" tabIndex={-1} aria-hidden disabled={saving} />

      <div className="flex min-w-0 flex-col gap-4">
        <div className={`${adminCard} flex flex-col gap-3 p-5`}>
          <Label htmlFor="body" className="text-base font-bold">
            Pertanyaan
          </Label>
          <Textarea id="body" name="body" defaultValue={question?.body ?? ""} className={`${field} min-h-24 px-3.5 py-3 md:text-base`} required />
          <ImageField name="image_url" label="gambar soal" initialUrl={question?.image_url ?? null} onBusyChange={trackUpload} />
        </div>

        <fieldset className={`${adminCard} flex min-w-0 flex-col gap-2.5 p-5`}>
          <legend className="sr-only">{scored ? "Pilihan jawaban dan skor" : "Pilihan jawaban dan kunci"}</legend>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <p className="text-base font-bold">Pilihan jawaban</p>
            <p className="text-[13px] text-slate-600">
              {scored
                ? "Beri tiap opsi skor 1 sampai 5; yang berskor 5 jawaban terbaik. TKP wajib A–E."
                : "Klik huruf untuk menentukan kunci. SKD wajib A–E, SKB boleh tanpa E. Opsi bergambar boleh tanpa teks."}
            </p>
          </div>
          {LETTERS.map((letter, index) => (
            <div
              key={letter}
              className={cn(
                "group/option flex flex-wrap items-center gap-3 rounded-2xl border border-line px-2.5 py-2",
                // Di TKP yang disorot opsi berskor 5. `has-checked` tidak bisa dipakai: <option> terpilih juga "checked".
                scored
                  ? "has-[option[value='5']:checked]:border-[#9ed4b8] has-[option[value='5']:checked]:bg-[#f0faf5]"
                  : "has-checked:border-[#9ed4b8] has-checked:bg-[#f0faf5]",
              )}
            >
              {scored ? (
                <span aria-hidden className={`${bubble} shrink-0`}>
                  {letter}
                </span>
              ) : (
                <label className="relative shrink-0 cursor-pointer">
                  <input
                    type="radio"
                    name="answer_key"
                    value={letter}
                    defaultChecked={question?.answer_key === letter}
                    required
                    aria-label={`Jadikan ${letter} kunci jawaban`}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`${bubble} peer-checked:border-ink-mint peer-checked:bg-ink-mint peer-checked:text-white peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50`}
                  >
                    {letter}
                  </span>
                </label>
              )}
              <Input
                name={`option_${letter}`}
                aria-label={`Opsi ${letter}`}
                defaultValue={question?.options[index]?.text ?? ""}
                className={`${field} flex-1 bg-card`}
              />
              {scored ? (
                <NativeSelect
                  name={`score_${letter}`}
                  aria-label={`Skor opsi ${letter}`}
                  defaultValue={question?.options[index]?.score ?? ""}
                  className="[&_select]:rounded-[14px] [&_select]:pl-3.5"
                  required
                >
                  <NativeSelectOption value="">Skor</NativeSelectOption>
                  {SCORES.map((score) => (
                    <NativeSelectOption key={score} value={score}>
                      Skor {score}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              ) : (
                <span className="hidden rounded-full bg-tint-mint px-2.5 py-1 text-xs font-bold text-ink-mint group-has-checked/option:inline">
                  Kunci
                </span>
              )}
              <ImageField
                name={`image_${letter}`}
                label={`gambar opsi ${letter}`}
                initialUrl={question?.options[index]?.image_url ?? null}
                onBusyChange={trackUpload}
                compact
              />
            </div>
          ))}
        </fieldset>

        <div className={`${adminCard} flex flex-col gap-3 p-5`}>
          <Label htmlFor="explanation" className="text-base font-bold">
            Pembahasan <span className="text-[13px] font-normal text-slate-600">boleh kosong</span>
          </Label>
          <Textarea id="explanation" name="explanation" defaultValue={question?.explanation ?? ""} className={`${field} min-h-24 px-3.5 py-3`} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6">
        <div className={`${adminCard} flex flex-col gap-4 p-5`}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="topic_code">Topik</Label>
            <NativeSelect
              id="topic_code"
              name="topic_code"
              defaultValue={question?.topic_code ?? ""}
              onChange={(event) => setTopicCode(event.target.value)}
              className={select}
              required
            >
              <NativeSelectOption value="">Pilih topik</NativeSelectOption>
              {groupByTestType(topics).map((group) => (
                <NativeSelectOptGroup key={group.label} label={group.label}>
                  {group.topics.map((topic) => (
                    <NativeSelectOption key={topic.code} value={topic.code}>
                      {topic.code} {topic.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelectOptGroup>
              ))}
            </NativeSelect>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="source_code">Sumber (boleh kosong)</Label>
            <NativeSelect id="source_code" name="source_code" defaultValue={question?.source_code ?? ""} className={select}>
              <NativeSelectOption value="">Tanpa sumber</NativeSelectOption>
              {sources.map((source) => (
                <NativeSelectOption key={source.code} value={source.code}>
                  {source.code} {source.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="source_detail">Rincian, misalnya pasal (boleh kosong)</Label>
            <Input id="source_detail" name="source_detail" defaultValue={question?.source_detail ?? ""} className={field} />
          </div>
        </div>

        {verified && (
          <p className="rounded-[18px] bg-tint-butter px-4 py-3.5 text-sm text-ink-butter">
            Soal ini sudah terverifikasi. Mengubah isinya mengembalikannya ke draf, kecuali disimpan dengan “Simpan dan verifikasi”.
          </p>
        )}

        <div className={`${adminCard} flex flex-col gap-2.5 p-5`}>
          {state?.error && (
            <p role="alert" className="rounded-[14px] bg-tint-rose px-3.5 py-3 text-sm font-semibold text-ink-rose">
              {state.error}
            </p>
          )}
          <Button type="submit" name="intent" value="verify" disabled={saving} className="rounded-full">
            Simpan dan verifikasi
          </Button>
          <Button type="submit" variant="tonal" disabled={saving} className="rounded-full">
            {pending ? "Menyimpan…" : uploading > 0 ? "Mengunggah gambar…" : "Simpan"}
          </Button>
          <Link href={listHref(filter)} className={buttonVariants({ variant: "outline", className: "rounded-full" })}>
            Batal
          </Link>
        </div>
      </div>
    </form>
  );
}
