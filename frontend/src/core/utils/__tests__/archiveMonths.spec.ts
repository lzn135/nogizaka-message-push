import { describe, expect, it } from "vitest";
import { archiveMonthsUrl } from "@/core/api/archiveMonths";

describe("archive month counts", () => {
  it("keeps the unfiltered request separate from each type and member", () => {
    const types = ["", "text", "picture", "voice", "video"];
    const urls = types.map((type) => archiveMonthsUrl("A & B", type));
    expect(new Set(urls).size).toBe(types.length);
    expect(urls[0]).toBe("/api/archive/months?member=A%20%26%20B");
    expect(urls[3]).toBe(`${urls[0]}&type=voice`);
    expect(archiveMonthsUrl("C", "voice")).not.toBe(urls[3]);
  });
});
