import { expect, test } from "vitest";
import { isTooLarge } from "./size";

test("file yang melewati batas kiriman server ditolak", () => {
  expect(isTooLarge("a".repeat(800_000))).toBe(false);
  expect(isTooLarge("a".repeat(900_000))).toBe(true);
});

test("yang dihitung ukuran setelah dikodekan, bukan jumlah huruf", () => {
  expect(isTooLarge('"'.repeat(500_000))).toBe(true);
  expect(isTooLarge("é".repeat(500_000))).toBe(true);
});
