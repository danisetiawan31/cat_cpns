export type TestTypeCode = "skd" | "skb";

// Urutan tampil. `ready` false berarti belum bisa dikerjakan peserta ("Segera").
export const TEST_TYPES: { code: TestTypeCode; label: string; ready: boolean }[] = [
  { code: "skd", label: "SKD", ready: false },
  { code: "skb", label: "SKB", ready: true },
];
