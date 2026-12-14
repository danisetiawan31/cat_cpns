"use client";

import { useAttempt } from "@/app/tryout/attempt-store";
import { MAIN_TEST_TYPE } from "@/lib/config";
import { grade, weakestTopics } from "@/lib/tryout/attempt";

/**
 * Hasil tryout terakhir yang sudah dinilai di browser ini: nilai topik `code` dan topik terlemah.
 * Keduanya kosong bila belum ada, termasuk saat halaman masih dirender di server.
 */
export function useLastTryout(code: string) {
  const attempt = useAttempt(MAIN_TEST_TYPE);
  const topics = attempt?.results ? grade(attempt).topics : [];
  return { own: topics.find((topic) => topic.code === code), weakest: weakestTopics(topics, 1)[0] };
}
