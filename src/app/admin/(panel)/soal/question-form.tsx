"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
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

export function QuestionForm({ id, question, verified, filter, topics, sources }: Props) {
  const [state, action, pending] = useActionState(saveQuestion.bind(null, id, filter), { error: null });
  // Jumlah gambar yang masih diunggah; selama ada, "Simpan" ditahan supaya gambar tidak tertinggal.
  const [uploading, setUploading] = useState(0);
  const trackUpload = (busy: boolean) => setUploading((count) => count + (busy ? 1 : -1));
  const saving = pending || uploading > 0;

  // Next.js mempertahankan isian saat pindah halaman. Setelah berhasil disimpan,
  // form dikosongkan supaya soal berikutnya mulai dari awal.
  const formRef = useRef<HTMLFormElement>(null);
  const submitted = useRef(false);
  useEffect(() => {
    if (state.error) submitted.current = false;
  }, [state]);
  useLayoutEffect(() => {
    const form = formRef.current;
    return () => {
      if (!submitted.current) return;
      submitted.current = false;
      form?.reset();
    };
  }, []);

  // Bukan <form action={...}>: cara itu mengosongkan isian setelah dikirim,
  // padahal isian harus tetap ada bila ditolak.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Tombol yang ditekan ikut dikirim: "Simpan" atau "Simpan dan verifikasi".
    const formData = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    submitted.current = true;
    startTransition(() => action(formData));
  }

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-x-6"
    >
      {verified && (
        <p className="rounded-xl border border-warm bg-warm-soft px-4 py-3 text-sm font-semibold text-warm-foreground lg:col-span-2">
          Mengubah isi mengembalikan soal ke draf, kecuali disimpan dengan “Simpan dan verifikasi”.
        </p>
      )}

      <div className="flex min-w-0 flex-col gap-4 lg:col-start-1">
        <div className="flex flex-col gap-2">
          <Label htmlFor="body">Pertanyaan</Label>
          <Textarea id="body" name="body" defaultValue={question?.body ?? ""} className="min-h-28 text-lg" required />
          <ImageField name="image_url" label="gambar soal" initialUrl={question?.image_url ?? null} onBusyChange={trackUpload} />
        </div>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-sm font-medium">Opsi (E boleh kosong; teks boleh kosong bila opsi bergambar)</legend>
          {LETTERS.map((letter, index) => (
            <div key={letter} className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <Label htmlFor={`option_${letter}`} className="w-3 font-bold text-muted-foreground">
                  {letter}
                </Label>
                <Input id={`option_${letter}`} name={`option_${letter}`} defaultValue={question?.options[index]?.text ?? ""} />
              </div>
              <div className="pl-6">
                <ImageField
                  name={`image_${letter}`}
                  label={`gambar opsi ${letter}`}
                  initialUrl={question?.options[index]?.image_url ?? null}
                  onBusyChange={trackUpload}
                  compact
                />
              </div>
            </div>
          ))}
        </fieldset>

        <div className="flex flex-col gap-2">
          <Label htmlFor="explanation">Pembahasan (boleh kosong)</Label>
          <Textarea id="explanation" name="explanation" defaultValue={question?.explanation ?? ""} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4 rounded-xl bg-muted p-5 lg:col-start-2 lg:row-span-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="topic_code">Topik</Label>
          <NativeSelect id="topic_code" name="topic_code" defaultValue={question?.topic_code ?? ""} className="w-full" required>
            <NativeSelectOption value="">Pilih topik</NativeSelectOption>
            {groupByTestType(topics).map((group) => (
              <NativeSelectOptGroup key={group.label} label={group.label}>
                {group.topics.map((topic) => (
                  <NativeSelectOption key={topic.code} value={topic.code} disabled={topic.closed}>
                    {topic.code} {topic.name}
                  </NativeSelectOption>
                ))}
              </NativeSelectOptGroup>
            ))}
          </NativeSelect>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="answer_key">Kunci jawaban</Label>
          <NativeSelect id="answer_key" name="answer_key" defaultValue={question?.answer_key ?? ""} className="w-full" required>
            <NativeSelectOption value="">Pilih kunci</NativeSelectOption>
            {LETTERS.map((letter) => (
              <NativeSelectOption key={letter} value={letter}>
                {letter}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="source_code">Sumber (boleh kosong)</Label>
          <NativeSelect id="source_code" name="source_code" defaultValue={question?.source_code ?? ""} className="w-full">
            <NativeSelectOption value="">Tanpa sumber</NativeSelectOption>
            {sources.map((source) => (
              <NativeSelectOption key={source.code} value={source.code}>
                {source.code} {source.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="source_detail">Rincian sumber, misalnya pasal (boleh kosong)</Label>
          <Input id="source_detail" name="source_detail" defaultValue={question?.source_detail ?? ""} />
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:col-start-1">
        {state?.error && (
          <p role="alert" className="text-destructive">
            {state.error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={saving}>
            {pending ? "Menyimpan…" : uploading > 0 ? "Mengunggah gambar…" : "Simpan"}
          </Button>
          <Button type="submit" name="intent" value="verify" variant="outline" disabled={saving}>
            Simpan dan verifikasi
          </Button>
          <Link href={listHref(filter)} className={buttonVariants({ variant: "outline" })}>
            Batal
          </Link>
        </div>
      </div>
    </form>
  );
}
