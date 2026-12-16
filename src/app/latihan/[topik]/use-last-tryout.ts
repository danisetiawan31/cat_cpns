"use client";

import { useAttempt } from "@/app/tryout/attempt-store";
import type { TestTypeCode } from "@/lib/config";
import { grade, weakestTopics } from "@/lib/tryout/attempt";

/**
 * Hasil tryout terakhir `testType` yang sudah dinilai di browser ini: nilai topik `code` dan topik terlemah.
 * Keduanya kosong bila belum ada, termasuk saat halaman masih dirender di server.
 */
export function useLastTryout(testType: TestTypeCode, code: string) {
  const attempt = useAttempt(testType);
  const topics = attempt?.results ? grade(attempt).topics : [];
  return { own: topics.find((topic) => topic.code === code), weakest: weakestTopics(topics, 1)[0] };
}
