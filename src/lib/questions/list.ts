// Filter daftar soal admin, dibawa lewat alamat halaman supaya tidak hilang
// setelah membuka lalu menyimpan satu soal.

export type ListFilter = { topic: string; status: "" | "draft" | "verified" };

export function listFilter(params: { topic?: unknown; status?: unknown }): ListFilter {
  const { topic, status } = params;
  return {
    topic: typeof topic === "string" && /^[A-Za-z0-9_-]+$/.test(topic) ? topic : "",
    status: status === "draft" || status === "verified" ? status : "",
  };
}

export function listHref({ topic, status }: ListFilter, path = "/admin", extra: Record<string, string> = {}): string {
  const query = new URLSearchParams({ ...(topic && { topic }), ...(status && { status }), ...extra }).toString();
  return query ? `${path}?${query}` : path;
}
