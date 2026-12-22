import { expect, test } from "vitest";
import { listFilter, listHref, searchPattern } from "./list";

test("filter yang tidak dikenal diabaikan", () => {
  expect(listFilter({ topic: "T01", status: "draft" })).toEqual({ topic: "T01", status: "draft", q: "" });
  expect(listFilter({ topic: ["T01", "T02"], status: "semua" })).toEqual({ topic: "", status: "", q: "" });
  expect(listFilter({ topic: "../login" })).toEqual({ topic: "", status: "", q: "" });
});

test("alamat daftar soal membawa filternya", () => {
  expect(listHref({ topic: "", status: "", q: "" })).toBe("/admin");
  expect(listHref({ topic: "T01", status: "", q: "" })).toBe("/admin?topic=T01");
  expect(listHref({ topic: "T01", status: "verified", q: "" })).toBe("/admin?topic=T01&status=verified");
});

test("alamat halaman soal membawa filter dan hasil simpan", () => {
  expect(listHref({ topic: "T01", status: "draft", q: "" }, "/admin/soal/abc")).toBe("/admin/soal/abc?topic=T01&status=draft");
  expect(listHref({ topic: "", status: "draft", q: "" }, "/admin", { saved: "verified" })).toBe(
    "/admin?status=draft&saved=verified",
  );
});

test("cari teks ikut dibawa dan dibatasi", () => {
  expect(listFilter({ q: "  deret  " }).q).toBe("deret");
  expect(listFilter({ q: ["a"] }).q).toBe("");
  expect(listFilter({ q: "x".repeat(300) }).q).toHaveLength(100);
  expect(listHref({ topic: "", status: "draft", q: "a b" })).toBe("/admin?status=draft&q=a+b");
});

test("karakter khusus dicari apa adanya", () => {
  expect(searchPattern("50%")).toBe("%50\\%%");
  expect(searchPattern("a_b")).toBe("%a\\_b%");
  expect(searchPattern("c\\d")).toBe("%c\\\\d%");
  expect(searchPattern("2*3")).toBe("%2_3%");
});
