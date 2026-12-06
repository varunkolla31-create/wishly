import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { occasionLabel } from "@/lib/catalog/labels";

const ENV_KEYS = ["WISHLY_DATA_DIR", "DB_DRIVER", "STORAGE_DRIVER"] as const;

describe("occasion labels", () => {
  it("uses the catalog name so joiners and apostrophes survive", () => {
    expect(occasionLabel("baby-shower-newborn")).toBe("Baby Shower and Newborn");
    expect(occasionLabel("mothers-fathers-day")).toBe(
      "Mother's Day and Father's Day",
    );
    expect(occasionLabel("love-valentine")).toBe("Love and Valentine");
    expect(occasionLabel("wedding-engagement")).toBe("Wedding and Engagement");
  });

  it("title-cases an unknown slug instead of leaving raw hyphens", () => {
    expect(occasionLabel("some-new-thing")).toBe("Some New Thing");
  });
});

describe("report repo (file driver)", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "wishly-report-"));
    process.env.WISHLY_DATA_DIR = dir;
    process.env.DB_DRIVER = "file";
    const mod = await import("@/lib/repos/report");
    mod.resetReportRepo();
  });

  afterEach(async () => {
    for (const key of ENV_KEYS) delete process.env[key];
    await rm(dir, { recursive: true, force: true });
  });

  it("stores a report and returns an id", async () => {
    const { reportRepo } = await import("@/lib/repos/report");
    const repo = reportRepo();
    expect(await repo.count()).toBe(0);

    const record = await repo.add({
      pageUrl: "https://wishly-eta.vercel.app/w/abc",
      reason: "harassment",
      details: "Threats in the message",
      reporterEmail: null,
    });

    expect(record.id).toMatch(/^rep_/);
    expect(record.status).toBe("open");
    expect(await repo.count()).toBe(1);
  });

  it("forget forwardReport when mail is not configured", async () => {
    const { forwardReport } = await import("@/lib/repos/report");
    await expect(
      forwardReport({
        id: "rep_x",
        pageUrl: "https://example.test/w/1",
        reason: "spam",
        details: null,
        reporterEmail: null,
        createdAt: new Date().toISOString(),
        status: "open",
      }),
    ).resolves.toBeUndefined();
  });
});
