"use client";

import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon, ClockIcon, SlidersHorizontalIcon } from "lucide-react";
import { useState } from "react";

import { ModeCard } from "@/components/home/mode-card";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { TopicCard } from "@/components/home/topic-card";
import { ExplanationBox } from "@/components/quiz/explanation-box";
import { NumberPanel } from "@/components/quiz/number-panel";
import { OptionList } from "@/components/quiz/option-list";
import { QuestionView } from "@/components/quiz/question-view";
import { QuizLayout } from "@/components/quiz/quiz-layout";
import { QuizTopBar } from "@/components/quiz/top-bar";
import { Button } from "@/components/ui/button";
import type { PublicQuestion } from "@/lib/practice/types";
import { cellState, type Entry } from "@/lib/quiz/session";

// Semua isi di halaman ini contoh, bukan soal dari database.
const diagram = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="150" font-family="sans-serif" font-size="14" text-anchor="middle"><g fill="#fff" stroke="#cbd5e1"><rect x="1" y="45" width="190" height="52" rx="8"/><rect x="469" y="45" width="190" height="52" rx="8"/></g><rect x="231" y="45" width="198" height="52" rx="8" fill="#eef4ff" stroke="#2563eb" stroke-width="2" stroke-dasharray="6 5"/><path d="M191 71h40M429 71h40" stroke="#94a3b8" stroke-width="2"/><g fill="#0a0f1c"><text x="96" y="76">Aplikasi dinas A</text><text x="564" y="76">Aplikasi dinas B</text><text x="330" y="78" fill="#2563eb" font-size="20" font-weight="700">?</text></g></svg>`,
)}`;

const toOptions = (texts: string[]) =>
  texts.map((text, index) => ({ letter: "ABCDE"[index], text, imageUrl: null }));

const textQuestion: PublicQuestion = {
  id: "contoh-teks",
  body: "Sebuah dinas memiliki lima aplikasi layanan yang masing-masing menyimpan data penduduk sendiri. Warga harus mengisi data yang sama berulang kali. Langkah pertama yang paling tepat adalah ...",
  imageUrl: null,
  options: toOptions([
    "Membeli server baru agar semua aplikasi berjalan lebih cepat",
    "Memverifikasi data tiap aplikasi, lalu menentukan sumber data acuan",
    "Menutup empat aplikasi dan hanya menyisakan satu",
    "Meminta warga memperbarui datanya di setiap aplikasi",
    "Mencetak data tiap aplikasi lalu mencocokkannya secara manual",
  ]),
};

const imageQuestion: PublicQuestion = {
  id: "contoh-gambar",
  body: "Perhatikan diagram berikut. Komponen bertanda tanya melakukan pertukaran layanan antaraplikasi. Komponen itu adalah ...",
  imageUrl: diagram,
  options: toOptions(["Pusat data nasional", "Sistem penghubung layanan", "Jaringan intra", "Aplikasi khusus"]),
};

const result = {
  answerKey: "B",
  explanation: "Data tiap aplikasi perlu dikenali dan diperiksa dulu supaya ada satu acuan yang dipakai bersama.",
  source: "Contoh sumber",
};

const initialEntries: Entry[] = Array.from({ length: 100 }, (_, index) => ({
  choice: index < 11 ? "B" : null,
  doubt: [6, 14, 18].includes(index),
  result: index < 11 ? result : null,
}));

export function Showcase() {
  const [entries, setEntries] = useState(initialEntries);
  const [current, setCurrent] = useState(11);
  const entry = entries[current];
  const question = current % 2 === 0 ? imageQuestion : textQuestion;
  const states = entries.map(cellState);
  const done = states.filter((state) => state === "done").length;

  const update = (change: Partial<Entry>) =>
    setEntries((all) => all.map((item, index) => (index === current ? { ...item, ...change } : item)));
  const go = (index: number) => setCurrent(Math.min(entries.length - 1, Math.max(0, index)));

  return (
    <>
      <QuizLayout
        openLabel={`Daftar soal (${done}/${entries.length})`}
        topBar={
          <QuizTopBar exitHref="/" title="Latihan · Dasar hukum SPBE" progress={((current + 1) / entries.length) * 100}>
            Soal {current + 1} dari {entries.length}
          </QuizTopBar>
        }
        panel={({ close, overlay }) => (
          <NumberPanel
            states={states}
            current={current}
            onSelect={(index) => {
              go(index);
              if (overlay) close();
            }}
            finishLabel="Selesai latihan"
            onFinish={() => go(0)}
            onClose={close}
            lastLetter={question.options.at(-1)?.letter}
          />
        )}
      >
        <QuestionView number={current + 1} total={entries.length} question={question}>
          <OptionList
            options={question.options}
            value={entry.choice}
            onChange={(choice) => update({ choice })}
            answerKey={entry.result?.answerKey}
            twoColumns={question.imageUrl !== null}
          />
          {entry.result && <ExplanationBox explanation={entry.result.explanation} source={entry.result.source} />}
          <div className="mt-2 flex flex-wrap gap-3 border-t pt-4">
            <Button variant="outline" disabled={current === 0} onClick={() => go(current - 1)}>
              <ArrowLeftIcon /> Sebelumnya
            </Button>
            <Button variant="outline" aria-pressed={entry.doubt} onClick={() => update({ doubt: !entry.doubt })}>
              Ragu-ragu
            </Button>
            {entry.result ? (
              <Button className="ml-auto" onClick={() => go(current + 1)}>
                Soal berikutnya <ArrowRightIcon />
              </Button>
            ) : (
              <Button className="ml-auto" disabled={!entry.choice} onClick={() => update({ result })}>
                Periksa jawaban
              </Button>
            )}
          </div>
        </QuestionView>
      </QuizLayout>

      <div className="border-t-8 border-secondary">
        <SiteHeader />
        <section id="topik" className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-8 sm:grid-cols-3 md:px-6">
          <TopicCard code="T01" index={0} icon={BookOpenIcon} title="Dasar hukum SPBE" description="Prinsip, unsur, dan peraturan" href="/komponen" />
          <TopicCard code="T02" index={1} icon={SlidersHorizontalIcon} title="Tata kelola" description="Rencana induk dan arsitektur" href="/komponen" />
          <TopicCard code="T12" index={3} icon={ClockIcon} title="Evaluasi" description="Pemantauan dan percepatan" href={null} />
        </section>
        <section id="mode" className="mx-auto grid w-full max-w-6xl gap-6 px-4 pb-12 md:grid-cols-2 md:px-6">
          <ModeCard
            tone="primary"
            icon={BookOpenIcon}
            title="Latihan"
            subtitle="Untuk memahami materi"
            points={["Tidak ada timer", "Pilih topik sesukamu", "Pembahasan muncul setelah menjawab"]}
            actionLabel="Mulai latihan"
            href="/komponen"
          />
          <ModeCard
            tone="dark"
            icon={ClockIcon}
            title="Tryout"
            subtitle="Untuk merasakan ujian"
            points={["100 soal dalam 90 menit", "Boleh lewati dan kembali lagi", "Skor dan pembahasan di akhir"]}
            actionLabel="Segera hadir"
            href={null}
          />
        </section>
        <SiteFooter />
      </div>
    </>
  );
}
