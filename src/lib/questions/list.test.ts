import { expect, test } from "vitest";
import { listFilter, listHref } from "./list";

test("filter yang tidak dikenal diabaikan", () => {
  expect(listFilter({ topic: "T01", status: "draft" })).toEqual({ topic: "T01", status: "draft" });
  expect(listFilter({ topic: ["T01", "T02"], status: "semua" })).toEqual({ topic: "", status: "" });
  expect(listFilter({ topic: "../login" })).toEqual({ topic: "", status: "" });
});

test("alamat daftar soal membawa filternya", () => {
  expect(listHref({ topic: "", status: "" })).toBe("/admin");
  expect(listHref({ topic: "T01", status: "" })).toBe("/admin?topic=T01");
  expect(listHref({ topic: "T01", status: "verified" })).toBe("/admin?topic=T01&status=verified");
});

test("alamat halaman soal membawa filter dan hasil simpan", () => {
  expect(listHref({ topic: "T01", status: "draft" }, "/admin/soal/abc")).toBe("/admin/soal/abc?topic=T01&status=draft");
  expect(listHref({ topic: "", status: "draft" }, "/admin", { saved: "verified" })).toBe(
    "/admin?status=draft&saved=verified",
  );
});
