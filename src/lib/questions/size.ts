// Server Action menolak kiriman di atas 1 MB. Ditolak lebih dulu di browser
// supaya pesannya jelas.
const MAX_BYTES = 900_000;

export const TOO_LARGE_MESSAGE = "File terlalu besar. Bagi menjadi beberapa file.";

export function isTooLarge(text: string): boolean {
  return new TextEncoder().encode(JSON.stringify(text)).length > MAX_BYTES;
}
