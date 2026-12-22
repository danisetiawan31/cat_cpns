import { expect, test } from "vitest";
import { imageStorageName } from "./image-file";

const svg = (content: string) => new Blob([content], { type: "image/svg+xml" });

test("nama gambar di penyimpanan mengikuti isinya, bukan nama berkasnya", async () => {
  const name = await imageStorageName(svg("<svg/>"));
  expect(name).toMatch(/^[0-9a-f]{64}\.svg$/);
  expect(await imageStorageName(svg("<svg/>"))).toBe(name);
  expect(await imageStorageName(svg("<svg></svg>"))).not.toBe(name);
});
