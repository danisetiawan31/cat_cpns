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

test("opsi E yang kosong dibuang, yang terisi dipakai", () => {
  expect(questionFromForm(form()).options).toEqual(["a", "b", "c", "d"]);
  expect(questionFromForm(form({ option_E: "e" })).options).toEqual(["a", "b", "c", "d", "e"]);
});

test("ganti baris dari browser disamakan, supaya soal yang tidak diubah tetap terverifikasi", () => {
  expect(questionFromForm(form({ body: "Baris 1\r\nBaris 2", explanation: "a\r\nb" }))).toMatchObject({
    body: "Baris 1\nBaris 2",
    explanation: "a\nb",
  });
});
