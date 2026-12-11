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

/** Lama tryout dalam detik. Bila soalnya kurang dari seharusnya, waktunya mengikuti perbandingan. */
export function tryoutDuration(picked: number, full: { questionCount: number; durationMinutes: number }): number {
  const minutes = Math.ceil((picked * full.durationMinutes) / full.questionCount);
  return Math.min(minutes, full.durationMinutes) * 60;
}
