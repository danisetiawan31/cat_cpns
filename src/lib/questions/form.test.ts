import { expect, test } from "vitest";
import { questionFromForm } from "./form";

function form(patch: Record<string, string> = {}) {
  const data = new FormData();
  const fields = {
    topic_code: "T01",
    body: "Apa?",
    option_A: "a",
    option_B: "b",
    option_C: "c",
    option_D: "d",
    option_E: "",
    answer_key: "A",
    ...patch,
  };
  Object.entries(fields).forEach(([name, value]) => data.set(name, value));
  return data;
}

const texts = (data: FormData) => questionFromForm(data).options.map((option) => option.text);

test("opsi E yang kosong dibuang, yang terisi dipakai", () => {
  expect(texts(form())).toEqual(["a", "b", "c", "d"]);
  expect(texts(form({ option_E: "e" }))).toEqual(["a", "b", "c", "d", "e"]);
});

test("opsi E yang hanya bergambar tetap dipakai", () => {
  expect(questionFromForm(form({ image_E: "https://x.test/e.svg" })).options).toHaveLength(5);
});

test("gambar soal dan gambar opsi ikut terbaca", () => {
  const question = questionFromForm(form({ image_url: "https://x.test/q.png", image_B: "https://x.test/b.png" }));
  expect(question.image_url).toBe("https://x.test/q.png");
  expect(question.options[1]).toEqual({ text: "b", image_url: "https://x.test/b.png" });
  expect(question.options[0]).toEqual({ text: "a", image_url: "" });
});

test("ganti baris dari browser disamakan, supaya soal yang tidak diubah tetap terverifikasi", () => {
  expect(questionFromForm(form({ body: "Baris 1\r\nBaris 2", explanation: "a\r\nb" }))).toMatchObject({
    body: "Baris 1\nBaris 2",
    explanation: "a\nb",
  });
});

test("skor TKP dari form ikut ke opsinya", () => {
  const data = form({ option_E: "e", score_A: "3", score_B: "1", score_C: "4", score_D: "5", score_E: "2", answer_key: "" });
  expect(questionFromForm(data).options.map((option) => option.score)).toEqual([3, 1, 4, 5, 2]);
});

test("tanpa isian skor, opsinya tidak punya field skor", () => {
  expect(questionFromForm(form()).options.every((option) => !("score" in option))).toBe(true);
});
