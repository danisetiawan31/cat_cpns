import { expect, test } from "vitest";
import { checkImageFile, IMAGE_TYPES, MAX_IMAGE_BYTES } from "./image-file";

test("PNG, JPEG, WebP, dan SVG di bawah 2 MB diterima", () => {
  for (const type of Object.keys(IMAGE_TYPES)) expect(checkImageFile({ type, size: 1000 })).toBeNull();
  expect(checkImageFile({ type: "image/png", size: MAX_IMAGE_BYTES })).toBeNull();
});

test("jenis lain ditolak, termasuk nama yang mirip properti objek", () => {
  expect(checkImageFile({ type: "image/gif", size: 1000 })).toMatch(/PNG, JPEG, WebP, atau SVG/);
  expect(checkImageFile({ type: "application/pdf", size: 1000 })).toMatch(/PNG, JPEG, WebP, atau SVG/);
  expect(checkImageFile({ type: "", size: 1000 })).toMatch(/PNG, JPEG, WebP, atau SVG/);
  expect(checkImageFile({ type: "toString", size: 1000 })).toMatch(/PNG, JPEG, WebP, atau SVG/);
});

test("berkas kosong atau lebih dari 2 MB ditolak", () => {
  expect(checkImageFile({ type: "image/png", size: 0 })).toBe("Berkas gambar kosong.");
  expect(checkImageFile({ type: "image/png", size: MAX_IMAGE_BYTES + 1 })).toBe("Gambar terlalu besar. Batasnya 2 MB.");
});
