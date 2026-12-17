import { describe, expect, it } from "vitest";
import { readyTestType } from "./config";

describe("readyTestType", () => {
  it("menerima jenis tes yang sudah siap", () => {
    expect(readyTestType("skb")).toBe("skb");
  });

  it.each(["skd", "xyz", "", "SKB", 1, null, undefined])("menolak %j", (value) => {
    expect(readyTestType(value)).toBeNull();
  });
});
