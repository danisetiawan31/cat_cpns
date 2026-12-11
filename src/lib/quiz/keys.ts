export type Shortcut = { type: "choose"; letter: string } | { type: "primary" } | { type: "move"; step: -1 | 1 };

/** Arti sebuah tombol di layar soal; null bila bukan pintasan. */
export function readShortcut(key: string, letters: string[]): Shortcut | null {
  if (key === "Enter") return { type: "primary" };
  if (key === "ArrowLeft") return { type: "move", step: -1 };
  if (key === "ArrowRight") return { type: "move", step: 1 };

  const letter = key.length === 1 ? key.toUpperCase() : "";
  return letters.includes(letter) ? { type: "choose", letter } : null;
}
