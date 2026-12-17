import { describe, expect, it } from "vitest";
import {
  answer,
  byPointsLost,
  createAttempt,
  dayLabel,
  doubtSummary,
  finish,
  formatClock,
  grade,
  paceDuration,
  paceLabel,
  parseAttempt,
  reviewIndices,
  secondsLeft,
  timeNotice,
  timeUsedLabel,
  toCheck,
  warningSeconds,
  weakestTopics,
  workState,
} from "./attempt";
import type { TryoutPaper } from "./types";

function question(id: string, topicCode: string) {
  return { id, body: `Soal ${id}`, imageUrl: null, options: [], topicCode, topicName: `Topik ${topicCode}` };
}

const paper: TryoutPaper = {
  questions: [question("q1", "T02"), question("q2", "T02"), question("q3", "T01"), question("q4", "T01")],
  durationSeconds: 600,
  correctScore: 5,
};

const start = 1_000_000;
const end = start + 600_000;

describe("waktu", () => {
  it("mulai berjalan saat tryout dibuat", () => {
    const attempt = createAttempt(paper, start);

    expect(attempt.endsAt).toBe(end);
    expect(secondsLeft(attempt, start)).toBe(600);
    expect(secondsLeft(attempt, end - 500)).toBe(1);
  });

  it("tidak pernah negatif, dan waktu selesai tidak melewati batas", () => {
    const attempt = createAttempt(paper, start);
    const later = end + 3_600_000;

    expect(secondsLeft(attempt, later)).toBe(0);
    expect(finish(attempt, later).finishedAt).toBe(end);
  });

  it("selesai lebih awal mencatat jam saat itu dan tidak berubah lagi", () => {
    const done = finish(createAttempt(paper, start), start + 5000);

    expect(done.finishedAt).toBe(start + 5000);
    expect(finish(done, end).finishedAt).toBe(start + 5000);
  });

  it.each([
    [5400, "1:30:00"],
    [3600, "1:00:00"],
    [299, "04:59"],
    [0, "00:00"],
  ])("%i detik ditulis %s", (seconds, text) => {
    expect(formatClock(seconds)).toBe(text);
  });
});

describe("answer", () => {
  it("menyimpan pilihan dan ragu-ragu selama waktu masih ada", () => {
    let attempt = answer(createAttempt(paper, start), 1, { choice: "B" }, end - 1);
    attempt = answer(attempt, 1, { doubt: true }, end - 1);

    expect(attempt.answers[1]).toEqual({ choice: "B", doubt: true });
    expect(attempt.answers[0]).toEqual({ choice: null, doubt: false });
  });

  it("menolak perubahan saat atau sesudah waktu habis", () => {
    const attempt = createAttempt(paper, start);

    expect(answer(attempt, 0, { choice: "A" }, end)).toBe(attempt);
    expect(answer(attempt, 0, { choice: "A" }, end + 1)).toBe(attempt);
  });

  it("menolak perubahan setelah selesai", () => {
    const done = finish(createAttempt(paper, start), start + 1);

    expect(answer(done, 0, { choice: "A" }, start + 2)).toBe(done);
  });
});

describe("workState", () => {
  it("dijawab tetap dihitung dijawab walau ditandai ragu-ragu", () => {
    expect(workState({ choice: null, doubt: false })).toBe("idle");
    expect(workState({ choice: null, doubt: true })).toBe("idle");
    expect(workState({ choice: "A", doubt: false })).toBe("done");
    expect(workState({ choice: "A", doubt: true })).toBe("done");
  });
});

describe("peringatan waktu", () => {
  it.each([
    [90 * 60, 300],
    [20 * 60, 240],
    [4 * 60, 48],
  ])("tryout %i detik mulai memperingatkan di sisa %i detik", (duration, warning) => {
    expect(warningSeconds(duration)).toBe(warning);
  });

  it.each([
    [301, null],
    [300, "Tinggal 5 menit lagi."],
    [61, "Tinggal 5 menit lagi."],
    [60, "Tinggal 1 menit lagi."],
    [1, "Tinggal 1 menit lagi."],
    [0, null],
  ])("tryout 90 menit, sisa %i detik", (left, notice) => {
    expect(timeNotice(left, 90 * 60)).toBe(notice);
  });

  it("tryout pendek tidak memperingatkan sejak awal", () => {
    expect(timeNotice(237, 4 * 60)).toBeNull();
    expect(timeNotice(48, 4 * 60)).toBe("Waktu hampir habis.");
  });
});

describe("toCheck", () => {
  const kosong = { choice: null, doubt: false };
  const yakin = { choice: "A", doubt: false };
  const ragu = { choice: "A", doubt: true };

  it("menunjuk soal pertama yang belum dijawab, walau ada ragu-ragu sebelumnya", () => {
    expect(toCheck([yakin, ragu, kosong, kosong])).toEqual({ index: 2, kind: "empty" });
  });

  it("kalau semua dijawab, menunjuk ragu-ragu pertama", () => {
    expect(toCheck([yakin, ragu, ragu])).toEqual({ index: 1, kind: "doubt" });
  });

  it("tidak menunjuk apa pun bila semua sudah yakin", () => {
    expect(toCheck([yakin, yakin])).toBeNull();
  });
});

describe("dayLabel", () => {
  const now = new Date(2026, 11, 11, 0, 30).getTime();

  it.each([
    ["hari ini", new Date(2026, 11, 11, 0, 5)],
    ["kemarin", new Date(2026, 11, 10, 23, 55)],
    ["3 hari lalu", new Date(2026, 11, 8, 12, 0)],
    // Jam perangkat yang dimundurkan tidak menghasilkan angka negatif.
    ["hari ini", new Date(2026, 11, 13, 12, 0)],
  ])("%s", (label, then) => {
    expect(dayLabel(then.getTime(), now)).toBe(label);
  });
});

describe("parseAttempt", () => {
  const saved = createAttempt(paper, start);

  it("membaca kembali isi yang disimpan", () => {
    expect(parseAttempt(JSON.stringify(saved))).toEqual(saved);
  });

  it.each([
    ["kosong", null],
    ["bukan JSON", "abc"],
    ["null", "null"],
    ["objek kosong", "{}"],
    ["versi lain", JSON.stringify({ ...saved, version: 0 })],
    ["versi 1, sebelum simpanan dipisah per jenis tes", JSON.stringify({ ...saved, version: 1 })],
    ["jumlah jawaban beda", JSON.stringify({ ...saved, answers: saved.answers.slice(1) })],
    ["soal tidak ada", JSON.stringify({ ...saved, paper: { ...paper, questions: [] }, answers: [] })],
    ["nomor di luar daftar", JSON.stringify({ ...saved, current: 4 })],
    ["jam selesai rusak", JSON.stringify({ ...saved, endsAt: "besok" })],
  ])("mengabaikan isi %s", (_label, raw) => {
    expect(parseAttempt(raw)).toBeNull();
  });
});

describe("grade", () => {
  it("menghitung benar, salah, kosong, dan melewati soal yang sudah ditarik", () => {
    const attempt = createAttempt(paper, start);
    attempt.answers[0] = { choice: "A", doubt: false }; // benar
    attempt.answers[1] = { choice: "B", doubt: false }; // salah
    attempt.answers[3] = { choice: "A", doubt: false }; // q4 tidak ada kuncinya
    const key = { answerKey: "A", explanation: null, source: null };
    attempt.results = { q1: key, q2: key, q3: key };

    expect(grade(attempt)).toEqual({
      correct: 1,
      wrong: 1,
      empty: 1,
      score: 5,
      maxScore: 15,
      topics: [
        { code: "T01", name: "Topik T01", correct: 0, total: 1, wrong: 0, empty: 1 },
        { code: "T02", name: "Topik T02", correct: 1, total: 2, wrong: 1, empty: 0 },
      ],
    });
  });
});

describe("weakestTopics", () => {
  const topic = (code: string, correct: number, total: number) => ({ code, name: code, correct, total });

  it("mengurutkan dari persentase benar terendah, paling banyak tiga", () => {
    const topics = [topic("T01", 5, 9), topic("T02", 4, 9), topic("T03", 9, 10), topic("T04", 2, 8)];

    expect(weakestTopics(topics).map((item) => item.code)).toEqual(["T04", "T02", "T01"]);
  });

  it("bila persentasenya sama, yang paling banyak salah didahulukan", () => {
    expect(weakestTopics([topic("T01", 1, 2), topic("T02", 4, 8)]).map((item) => item.code)).toEqual(["T02", "T01"]);
  });

  it("topik yang benar semua tidak disebut", () => {
    expect(weakestTopics([topic("T01", 3, 3), topic("T02", 1, 3)]).map((item) => item.code)).toEqual(["T02"]);
    expect(weakestTopics([topic("T01", 3, 3)])).toEqual([]);
  });
});

describe("timeUsedLabel", () => {
  it.each([
    [20, "kurang dari 1 menit"],
    [60, "1 menit"],
    [200, "3 menit"],
    [600, "10 menit"],
  ])("selesai setelah %i detik ditulis %s", (seconds, label) => {
    const done = finish(createAttempt(paper, start), start + seconds * 1000);

    expect(timeUsedLabel(done)).toBe(label);
  });
});

describe("reviewIndices", () => {
  const key = { answerKey: "A", explanation: null, source: null };
  const attempt = createAttempt(paper, start);
  attempt.answers[0] = { choice: "A", doubt: true }; // benar, ragu
  attempt.answers[1] = { choice: "B", doubt: false }; // salah
  attempt.answers[3] = { choice: "A", doubt: false }; // q4 sudah ditarik
  attempt.results = { q1: key, q2: key, q3: key };

  it.each([
    ["all", [0, 1, 2, 3]],
    ["wrong", [1]],
    ["empty", [2]],
    ["missed", [1, 2]],
    ["doubt", [0]],
  ] as const)("saringan %s", (filter, expected) => {
    expect(reviewIndices(attempt, filter)).toEqual(expected);
  });

  it("menghitung berapa tebakan ragu-ragu yang ternyata benar", () => {
    expect(doubtSummary(attempt)).toEqual({ total: 1, correct: 1 });
  });
});

describe("byPointsLost", () => {
  const topic = (code: string, correct: number, total: number) => ({ code, name: code, correct, total });

  it("mendahulukan topik yang paling banyak tidak benar, lalu urutan kode", () => {
    const topics = [topic("T03", 7, 8), topic("T01", 2, 8), topic("T04", 3, 9), topic("T02", 2, 8)];

    expect(byPointsLost(topics).map((item) => item.code)).toEqual(["T01", "T02", "T04", "T03"]);
  });

  it("bila poin hilangnya sama, mendahulukan yang persentase benarnya lebih rendah", () => {
    const topics = [topic("T01", 3, 9), topic("T02", 2, 8)];

    expect(byPointsLost(topics).map((item) => item.code)).toEqual(["T02", "T01"]);
  });
});

describe("paceDuration", () => {
  it.each([
    [3730, 93, "40 detik"],
    [600, 4, "2 menit"],
    [600, 0, null],
    [0, 5, null],
  ])("sisa %i detik untuk %i soal", (left, unanswered, duration) => {
    expect(paceDuration(left, unanswered)).toBe(duration);
  });
});

describe("paceLabel", () => {
  it.each([
    [3730, 93, "40 detik per soal tersisa"],
    [600, 4, "2 menit per soal tersisa"],
    [600, 0, null],
    [0, 5, null],
  ])("sisa %i detik untuk %i soal", (left, unanswered, label) => {
    expect(paceLabel(left, unanswered)).toBe(label);
  });
});
