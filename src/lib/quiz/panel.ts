// Lebar panel daftar soal (px): 280 memuat 7 nomor per baris, 376 memuat 10, 438 memuat 12.
export const PANEL_MIN = 280;
export const PANEL_MAX = 438;
export const PANEL_DEFAULT = 376;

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
