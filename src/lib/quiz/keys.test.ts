import { describe, expect, it } from "vitest";
import { readShortcut } from "./keys";

const letters = ["A", "B", "C", "D"];

describe("readShortcut", () => {
  it("memilih opsi dengan hurufnya, besar atau kecil", () => {
    expect(readShortcut("b", letters)).toEqual({ type: "choose", letter: "B" });
    expect(readShortcut("D", letters)).toEqual({ type: "choose", letter: "D" });
  });

  it("mengabaikan huruf yang tidak ada di soal", () => {
    expect(readShortcut("e", letters)).toBeNull();
    expect(readShortcut("z", letters)).toBeNull();
  });

  it("Enter menjalankan tombol utama", () => {
    expect(readShortcut("Enter", letters)).toEqual({ type: "primary" });
  });

  it("panah kiri dan kanan pindah soal", () => {
    expect(readShortcut("ArrowLeft", letters)).toEqual({ type: "move", step: -1 });
    expect(readShortcut("ArrowRight", letters)).toEqual({ type: "move", step: 1 });
  });

  it("membiarkan tombol lain", () => {
    for (const key of ["Tab", "Escape", "ArrowDown", " ", "Shift"]) expect(readShortcut(key, letters)).toBeNull();
  });
});
