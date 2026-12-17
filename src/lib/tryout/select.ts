import { shuffle } from "../practice/select";

// Mengambil soal bergiliran dari tiap topik, supaya pembagiannya rata.
// Topik yang soalnya habis dilewati, jadi kekurangannya diisi topik lain.
export function pickBalanced<T extends { topicCode: string }>(items: T[], count: number, random: () => number): T[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const group = groups.get(item.topicCode);
    if (group) group.push(item);
    else groups.set(item.topicCode, [item]);
  }
  // Urutan topik ikut diacak: topik yang kebagian satu soal lebih tidak selalu sama.
  const queues = shuffle([...groups.values()], random).map((group) => shuffle(group, random));

  const picked: T[] = [];
  const target = Math.min(count, items.length);
  while (picked.length < target) {
    for (const queue of queues) {
      const next = queue.pop();
      if (next && picked.length < target) picked.push(next);
    }
  }
  return shuffle(picked, random);
}

/** Berapa soal tiap topik yang masuk tryout. `max` lebih besar dari `min` bila jatah sisanya diundi. */
export function topicShares(items: { topicCode: string }[], count: number) {
  const sizes = new Map<string, number>();
  for (const { topicCode } of items) sizes.set(topicCode, (sizes.get(topicCode) ?? 0) + 1);

  const target = Math.min(count, items.length);
  const largest = Math.max(0, ...sizes.values());
  const taken = (level: number) => [...sizes.values()].reduce((sum, size) => sum + Math.min(size, level), 0);
  let level = 0;
  while (level < largest && taken(level + 1) <= target) level++;
  const leftover = target > taken(level);

  return [...sizes]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([topicCode, size]) => {
      const min = Math.min(size, level);
      return { topicCode, min, max: leftover && size > level ? level + 1 : min };
    });
}

/**
 * Kesiapan tryout dari soal yang ada sekarang: hanya topik inti, dan tryout baru dibuka bila soalnya
 * sudah cukup seperti aturan tes. Dipakai beranda, supaya sama dengan halaman Tryout.
 */
export function tryoutOffer(
  full: { questionCount: number },
  topics: { category: "core" | "supplementary"; available: number }[],
) {
  const core = topics.filter((topic) => topic.category === "core" && topic.available > 0);
  const available = core.reduce((sum, topic) => sum + topic.available, 0);
  return {
    questionCount: Math.min(available, full.questionCount),
    topicCount: core.length,
    ready: available >= full.questionCount,
  };
}
