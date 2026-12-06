import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { wishRepo } from "@/lib/repos/index";
import { toPublicWishMeta } from "@/lib/wishes/public";

describe("unlock ritual", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "wishly-ritual-"));
    process.env.WISHLY_DATA_DIR = dir;
  });

  afterEach(async () => {
    delete process.env.WISHLY_DATA_DIR;
    await rm(dir, { recursive: true, force: true });
  });

  it("defaults to null and survives a round trip", async () => {
    const created = await wishRepo().create({
      ownerId: "owner_1",
      category: "birthday",
      templateId: "cake-celebration",
    });
    expect(created.unlockRitual).toBeNull();

    const updated = await wishRepo().update(created.wishId, {
      unlockRitual: "wax-seal",
    });
    expect(updated?.unlockRitual).toBe("wax-seal");

    const stored = await wishRepo().getById(created.wishId);
    expect(stored?.unlockRitual).toBe("wax-seal");
  });

  it("exposes the ritual on the public lock-screen meta only", async () => {
    const created = await wishRepo().create({
      ownerId: "owner_1",
      category: "diwali",
      templateId: "festival-lights",
    });
    const updated = await wishRepo().update(created.wishId, {
      unlockRitual: "light-diyas",
    });
    if (!updated) throw new Error("Expected the wish to exist.");

    const meta = toPublicWishMeta(updated);
    expect(meta.unlockRitual).toBe("light-diyas");
  });
});
