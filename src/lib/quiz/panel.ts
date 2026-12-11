// Lebar panel daftar soal (px): 228 memuat 6 nomor per baris, 340 memuat 10, 408 memuat 12.
export const PANEL_MIN = 228;
export const PANEL_MAX = 408;
export const PANEL_DEFAULT = 340;

export type PanelPrefs = { width: number; open: boolean };

export const DEFAULT_PANEL_PREFS: PanelPrefs = { width: PANEL_DEFAULT, open: true };

export function clampPanelWidth(width: number): number {
  if (!Number.isFinite(width)) return PANEL_DEFAULT;
  return Math.min(PANEL_MAX, Math.max(PANEL_MIN, Math.round(width)));
}

export function readPanelPrefs(raw: string | null): PanelPrefs {
  if (!raw) return DEFAULT_PANEL_PREFS;
  try {
    const saved = JSON.parse(raw) as Partial<PanelPrefs> | null;
    return {
      width: typeof saved?.width === "number" ? clampPanelWidth(saved.width) : PANEL_DEFAULT,
      open: typeof saved?.open === "boolean" ? saved.open : true,
    };
  } catch {
    return DEFAULT_PANEL_PREFS;
  }
}
