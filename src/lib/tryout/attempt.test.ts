import { describe, expect, it } from "vitest";
import { answer, createAttempt, finish, formatClock, grade, parseAttempt, secondsLeft, workState } from "./attempt";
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
  it("ragu-ragu mengalahkan sudah dijawab", () => {
    expect(workState({ choice: null, doubt: false })).toBe("idle");
    expect(workState({ choice: "A", doubt: false })).toBe("done");
    expect(workState({ choice: "A", doubt: true })).toBe("doubt");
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
        { code: "T01", name: "Topik T01", correct: 0, total: 1 },
        { code: "T02", name: "Topik T02", correct: 1, total: 2 },
      ],
    });
  });
});
