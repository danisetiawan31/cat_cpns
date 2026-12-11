import { describe, expect, it } from "vitest";
import { PANEL_DEFAULT, PANEL_MAX, PANEL_MIN, clampPanelWidth, readPanelPrefs } from "./panel";

describe("clampPanelWidth", () => {
  it("menahan lebar di antara batas bawah dan atas", () => {
    expect(clampPanelWidth(100)).toBe(PANEL_MIN);
    expect(clampPanelWidth(999)).toBe(PANEL_MAX);
    expect(clampPanelWidth(300)).toBe(300);
  });

  it("memakai lebar bawaan bila angkanya tidak sah", () => {
    expect(clampPanelWidth(Number.NaN)).toBe(PANEL_DEFAULT);
  });
});

describe("readPanelPrefs", () => {
  const bawaan = { width: 340, open: true };

  it("memakai bawaan bila belum ada simpanan atau isinya rusak", () => {
    expect(readPanelPrefs(null)).toEqual(bawaan);
    expect(readPanelPrefs("bukan json")).toEqual(bawaan);
    expect(readPanelPrefs("null")).toEqual(bawaan);
    expect(readPanelPrefs('{"width":"x"}')).toEqual(bawaan);
  });

  it("membaca lebar dan status tutup yang tersimpan", () => {
    expect(readPanelPrefs('{"width":300,"open":false}')).toEqual({ width: 300, open: false });
  });

  it("merapikan lebar tersimpan yang melewati batas", () => {
    expect(readPanelPrefs('{"width":50,"open":true}')).toEqual({ width: 228, open: true });
  });
});
