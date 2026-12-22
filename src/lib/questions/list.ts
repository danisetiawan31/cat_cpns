// Filter daftar soal admin, dibawa lewat alamat halaman supaya tidak hilang
// setelah membuka lalu menyimpan satu soal.

export type ListFilter = { topic: string; status: "" | "draft" | "verified"; q: string };

const MAX_QUERY = 100;

export function listFilter(params: { topic?: unknown; status?: unknown; q?: unknown }): ListFilter {
  const { topic, status, q } = params;
  return {
    topic: typeof topic === "string" && /^[A-Za-z0-9_-]+$/.test(topic) ? topic : "",
    status: status === "draft" || status === "verified" ? status : "",
    q: typeof q === "string" ? q.trim().slice(0, MAX_QUERY) : "",
  };
}

export function listHref({ topic, status, q }: ListFilter, path = "/admin", extra: Record<string, string> = {}): string {
  const query = new URLSearchParams({ ...(topic && { topic }), ...(status && { status }), ...(q && { q }), ...extra }).toString();
  return query ? `${path}?${query}` : path;
}

/** Pola `ilike` untuk mencari teks apa adanya. `*` diganti `_` karena PostgREST menganggapnya sama dengan `%`. */
export function searchPattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, "\\$&").replace(/\*/g, "_")}%`;
}
