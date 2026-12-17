export type TestTypeCode = "skd" | "skb";

// Urutan tampil. `ready` false berarti belum bisa dikerjakan peserta ("Segera").
export const TEST_TYPES: { code: TestTypeCode; label: string; ready: boolean }[] = [
  { code: "skd", label: "SKD", ready: false },
  { code: "skb", label: "SKB", ready: true },
];

/** Jenis tes yang dipakai beranda dan latihan selama baru satu yang siap. */
export const MAIN_TEST_TYPE: TestTypeCode = "skb";

/** Kode jenis tes yang sudah bisa dikerjakan; null untuk yang lain. Isinya boleh datang dari browser. */
export function readyTestType(value: unknown): TestTypeCode | null {
  return TEST_TYPES.find((type) => type.ready && type.code === value)?.code ?? null;
}
