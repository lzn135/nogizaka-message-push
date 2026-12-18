import { describe, expect, it } from "vitest";
import { buildReportUrl, filterReportMembers, todayIso } from "@/core/api/report";

describe("report api helpers", () => {
  it("matches the current input immediately and preserves ranking order", () => {
    const rows = [
      { key: "賀喜遥香", name: "賀喜_遥香", display: "賀喜 遥香" },
      { key: "大野愛実", name: "大野_愛実", display: "大野 愛実" },
    ];
    expect(filterReportMembers(rows, "大野　愛")).toEqual([rows[1]]);
    expect(filterReportMembers(rows, "未找到")).toEqual([]);
    expect(filterReportMembers(rows, "")).toEqual(rows);
  });

  it("builds a minimal query and omits defaults", () => {
    const url = buildReportUrl({
      period: "month",
      anchor: "2026-12-17",
      group: "all",
      member: "",
      q: "  ",
      wordSource: "msg",
    });
    expect(url).toBe("/api/archive/report?period=month&anchor=2026-12-17&words=40");
  });

  it("encodes group, member, search and word source", () => {
    const url = new URL(
      buildReportUrl({
        period: "week",
        anchor: "2026-12-17",
        group: "hinatazaka",
        member: "大野愛実",
        q: "大野",
        wordSource: "all",
        words: 20,
      }),
      "http://x",
    );
    expect(url.searchParams.get("group")).toBe("hinatazaka");
    expect(url.searchParams.get("member")).toBe("大野愛実");
    expect(url.searchParams.get("q")).toBe("大野");
    expect(url.searchParams.get("word_source")).toBe("all");
    expect(url.searchParams.get("words")).toBe("20");
  });

  it("computes today in JST", () => {
    // 2026-12-17 16:30 UTC == 2026-12-18 01:30 JST
    expect(todayIso(new Date(Date.UTC(2026, 11, 17, 16, 30)))).toBe("2026-12-18");
  });
});
