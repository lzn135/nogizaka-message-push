import { describe, expect, it } from "vitest";
import { archiveHref, archiveSection, archiveTabs } from "@/core/utils/archiveNavigation";

describe("report navigation", () => {
  it.each(archiveTabs)("opens the matching archive tab for $id", ({ id }) => {
    const url = new URL(archiveHref(id), "https://example.test");
    expect(url.pathname).toBe("/v2/archive");
    expect(archiveSection(url.searchParams.get("section"))).toBe(id);
  });

  it("defaults to home for unrecognized sections", () => {
    expect(archiveSection("admin")).toBe("home");
    expect(archiveSection("report")).toBe("home");
  });
});
