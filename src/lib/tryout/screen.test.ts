import { describe, expect, it } from "vitest";
import { createAttempt, finish } from "./attempt";
import { tryoutScreen, unfinished } from "./screen";

const paper = {
  questions: [{ id: "q1", body: "Soal", imageUrl: null, options: [], topicCode: "T01", topicName: "Topik" }],
  durationSeconds: 60,
  correctScore: 5,
};
const running = createAttempt(paper, 1000);
const ungraded = finish(running, 2000);
const graded = { ...ungraded, results: { q1: { answerKey: "A", explanation: null, source: null } } };

describe("tryoutScreen", () => {
  it("belum pernah tryout: pembuka, apa pun alamatnya", () => {
    expect(tryoutScreen(null, "")).toBe("intro");
    expect(tryoutScreen(null, "#hasil")).toBe("intro");
  });

  it("tryout yang berjalan selalu kembali ke soal", () => {
    expect(tryoutScreen(running, "")).toBe("session");
    expect(tryoutScreen(running, "#pembahasan")).toBe("session");
  });

  it("yang belum dinilai selalu ke hasil, supaya nilainya dihitung", () => {
    expect(tryoutScreen(ungraded, "")).toBe("result");
    expect(tryoutScreen(ungraded, "#pembahasan")).toBe("result");
  });

  it("membuka /tryout lagi menampilkan pembuka, bukan hasil lama", () => {
    expect(tryoutScreen(graded, "")).toBe("intro");
    expect(tryoutScreen(graded, "#lain")).toBe("intro");
  });

  it("hasil dan pembahasan punya alamat sendiri", () => {
    expect(tryoutScreen(graded, "#hasil")).toBe("result");
    expect(tryoutScreen(graded, "#pembahasan")).toBe("review");
  });
});

describe("unfinished", () => {
  it("tanpa tryout atau sudah selesai: tidak ada yang dilanjutkan", () => {
    expect(unfinished(null, 0)).toBeNull();
    expect(unfinished(finish(running, 2000), 100)).toBeNull();
  });

  it("masih ada waktu: berjalan", () => {
    expect(unfinished(running, 100)).toBe("running");
  });

  it("waktu habis tetapi belum ditutup: tinggal dilihat nilainya", () => {
    expect(unfinished(running, 0)).toBe("expired");
  });
});
