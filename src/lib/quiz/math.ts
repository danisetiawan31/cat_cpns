/**
 * Mencari rumus LaTeX di dalam teks soal: `$...$` dan `\(...\)` di dalam baris, `$$...$$` dan
 * `\[...\]` sebagai blok. `\$` berarti tanda dolar biasa.
 */

export type Segment =
  | { math: false; value: string }
  | { math: true; value: string; source: string; display: boolean };

// `$` tunggal dianggap rumus hanya bila menempel pada isinya dan penutupnya tidak diikuti angka,
// supaya "Harga $5 dan $10" tetap teks biasa.
const MATH = /\\\$|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?!\s)((?:\\.|[^$\\\n])+?)(?<!\s)\$(?!\d)/g;

export function splitMath(text: string): Segment[] {
  const segments: Segment[] = [];
  let plain = "";
  let end = 0;

  for (const match of text.matchAll(MATH)) {
    const [source, dollars, brackets, parens, dollar] = match;
    plain += text.slice(end, match.index);
    end = match.index + source.length;

    if (source === "\\$") {
      plain += "$";
      continue;
    }

    if (plain) segments.push({ math: false, value: plain });
    plain = "";
    segments.push({ math: true, value: dollars ?? brackets ?? parens ?? dollar, source, display: Boolean(dollars ?? brackets) });
  }

  plain += text.slice(end);
  if (plain) segments.push({ math: false, value: plain });
  return trimAroundBlocks(segments);
}

// Rumus blok sudah berdiri di barisnya sendiri; satu baris baru di sebelahnya akan menambah baris kosong.
function trimAroundBlocks(segments: Segment[]): Segment[] {
  const isBlock = (segment?: Segment) => segment?.math === true && segment.display;

  return segments
    .map((segment, i) => {
      if (segment.math) return segment;
      let { value } = segment;
      if (isBlock(segments[i - 1])) value = value.replace(/^\n/, "");
      if (isBlock(segments[i + 1])) value = value.replace(/\n$/, "");
      return { math: false as const, value };
    })
    .filter((segment) => segment.value !== "");
}

/**
 * Menyembunyikan rumus selama teks ditata, supaya pemecah kalimat dan baris tidak memotong di
 * tengahnya. `restore` mengembalikan rumus aslinya.
 */
export function maskMath(text: string): { masked: string; restore: (part: string) => string } {
  const sources: string[] = [];
  const masked = text.replace(MATH, (source) => `\uE000${sources.push(source) - 1}\uE000`);

  return { masked, restore: (part) => part.replace(/\uE000(\d+)\uE000/g, (_, index) => sources[Number(index)]) };
}
