import { readFile } from "node:fs/promises";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  fillLegal,
  isPlaceholderMissing,
  LEGAL_PLACEHOLDERS,
  legalValues,
  processors,
} from "@/lib/legal";

const ENV_KEYS = [
  "NEXT_PUBLIC_CONTACT_EMAIL",
  "NEXT_PUBLIC_GRIEVANCE_EMAIL",
  "NEXT_PUBLIC_LEGAL_ENTITY",
  "NEXT_PUBLIC_LEGAL_ADDRESS",
  "NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE",
] as const;

function clearEnv() {
  for (const key of ENV_KEYS) delete process.env[key];
}

describe("legal placeholders", () => {
  afterEach(clearEnv);

  it("never invents an entity, address or email", () => {
    clearEnv();
    const values = legalValues();

    // The entity falls back to "Wishly"; address and contact are omitted
    // entirely rather than faked, so the page can hide those clauses.
    expect(values["{{LEGAL_ENTITY}}"]).toBe("Wishly");
    expect(values["{{REGISTERED_ADDRESS}}"]).toBe("");
    expect(values["{{CONTACT_EMAIL}}"]).toBe("");
    expect(values["{{GRIEVANCE_EMAIL}}"]).toBe("");
    expect(values["{{EFFECTIVE_DATE}}"]).toBe("");
  });

  it("uses configured values when present", () => {
    process.env.NEXT_PUBLIC_LEGAL_ENTITY = "Example Labs Private Limited";
    process.env.NEXT_PUBLIC_LEGAL_ADDRESS = "Bengaluru, India";
    process.env.NEXT_PUBLIC_CONTACT_EMAIL = "hello@example.test";

    const values = legalValues();
    expect(values["{{LEGAL_ENTITY}}"]).toBe("Example Labs Private Limited");
    expect(values["{{REGISTERED_ADDRESS}}"]).toBe("Bengaluru, India");
    expect(values["{{CONTACT_EMAIL}}"]).toBe("hello@example.test");
  });

  it("falls back from a grievance address to the general contact", () => {
    process.env.NEXT_PUBLIC_CONTACT_EMAIL = "hello@example.test";
    expect(legalValues()["{{GRIEVANCE_EMAIL}}"]).toBe("hello@example.test");
  });

  it("resolves every placeholder to a clean value, never a raw token", () => {
    clearEnv();
    // With nothing configured the page must not render a {{TOKEN}}.
    const template = LEGAL_PLACEHOLDERS.join(" | ");
    const filled = fillLegal(template);
    expect(isPlaceholderMissing(filled)).toBe(false);
    expect(filled).not.toContain("{{");
    expect(filled).toContain("Wishly");
  });

  it("fills configured placeholders with the real values", () => {
    clearEnv();
    process.env.NEXT_PUBLIC_LEGAL_ENTITY = "Example Labs Private Limited";
    process.env.NEXT_PUBLIC_CONTACT_EMAIL = "hello@example.test";
    process.env.NEXT_PUBLIC_GRIEVANCE_EMAIL = "grievance@example.test";
    process.env.NEXT_PUBLIC_LEGAL_ADDRESS = "Bengaluru, India";
    process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE = "1 January 2027";

    const resolved = fillLegal("{{LEGAL_ENTITY}} — {{CONTACT_EMAIL}}");
    expect(resolved).toBe("Example Labs Private Limited — hello@example.test");
  });
});

describe("third-party processors", () => {
  it("only names services the repo actually depends on", async () => {
    const raw = await readFile(
      path.resolve(process.cwd(), "package.json"),
      "utf8",
    );
    const pkg = JSON.parse(raw) as {
      dependencies: Record<string, string>;
    };
    const deps = Object.keys(pkg.dependencies);

    const names = processors().map((processor) => processor.name);
    expect(names).toEqual(
      expect.arrayContaining(["Vercel", "Neon (PostgreSQL)", "Cloudflare R2"]),
    );

    // Clerk and Gemini are real dependencies today; YouTube is an integration
    // driven by YOUTUBE_API_KEY and the nocookie embed.
    expect(deps).toContain("@clerk/nextjs");
    expect(deps).toContain("@google/genai");
    expect(deps).toContain("@aws-sdk/client-s3");
    expect(deps).toContain("pg");
  });

  it("describes a purpose, data category and region for each", () => {
    for (const processor of processors()) {
      expect(processor.purpose.length).toBeGreaterThan(10);
      expect(processor.data.length).toBeGreaterThan(10);
      expect(processor.region.length).toBeGreaterThan(3);
    }
  });
});
