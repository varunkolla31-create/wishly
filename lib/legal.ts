import { contactEmail, grievanceEmail, siteUrl } from "@/lib/config-public";

/**
 * Legal copy values.
 *
 * The pages never render raw `{{TOKEN}}` placeholders in production. Every
 * value has a clean, honest fallback: the product is always attributable to
 * "Wishly", and the address, contact and effective date are omitted (not
 * faked) until they are configured. Omission is the safe default — a made-up
 * company name or postal address would be worse than saying less.
 */

export const LEGAL_PLACEHOLDERS = [
  "{{LEGAL_ENTITY}}",
  "{{REGISTERED_ADDRESS}}",
  "{{CONTACT_EMAIL}}",
  "{{GRIEVANCE_EMAIL}}",
  "{{SITE_URL}}",
  "{{EFFECTIVE_DATE}}",
] as const;

export type LegalPlaceholder = (typeof LEGAL_PLACEHOLDERS)[number];

/** The operating entity, or "Wishly" until a real one is configured. */
export function legalEntity(): string {
  return process.env.NEXT_PUBLIC_LEGAL_ENTITY?.trim() || "Wishly";
}

/** Registered address, or null so the page can omit the clause entirely. */
export function legalAddress(): string | null {
  return process.env.NEXT_PUBLIC_LEGAL_ADDRESS?.trim() || null;
}

/** Effective date, or null so the page can hide the "Effective …" line. */
export function legalEffectiveDate(): string | null {
  return process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE?.trim() || null;
}

/**
 * Resolved values for the token-based copy. Empty string means "not
 * configured", which the pages turn into a clean omission rather than a
 * dangling phrase.
 */
export function legalValues(): Record<LegalPlaceholder, string> {
  const address = legalAddress();
  const contact = contactEmail()?.trim() ?? "";
  const grievance = grievanceEmail()?.trim() ?? contact;

  return {
    "{{LEGAL_ENTITY}}": legalEntity(),
    "{{REGISTERED_ADDRESS}}": address ?? "",
    "{{CONTACT_EMAIL}}": contact,
    "{{GRIEVANCE_EMAIL}}": grievance,
    "{{SITE_URL}}": siteUrl(),
    "{{EFFECTIVE_DATE}}": legalEffectiveDate() ?? "",
  };
}

/** Replaces every known placeholder in a string of legal copy. */
export function fillLegal(text: string): string {
  const values = legalValues();
  return Object.entries(values).reduce(
    (output, [placeholder, value]) => output.split(placeholder).join(value),
    text,
  );
}

/** True if a string still contains an unresolved `{{TOKEN}}`. */
export function isPlaceholderMissing(value: string): boolean {
  return /\{\{[A-Z_]+\}\}/.test(value);
}

/**
 * Third-party processors, derived from the dependencies this app actually
 * ships. Keep this list honest: if a dependency is removed, remove its entry.
 */
export interface Processor {
  name: string;
  purpose: string;
  data: string;
  region: string;
}

export function processors(): Processor[] {
  return [
    {
      name: "Vercel",
      purpose: "Hosting and serving the site",
      data: "Request logs, IP address, and the pages you request",
      region: "Global edge network; primary region configurable",
    },
    {
      name: "Neon (PostgreSQL)",
      purpose: "Storing wishes, replies and contribution records",
      data: "Wish content, hashed passwords, hashed IPs for rate limiting",
      region: "Configured database region (currently us-east-1)",
    },
    {
      name: "Cloudflare R2",
      purpose: "Storing uploaded photos, videos and voice notes",
      data: "Media files and their object keys",
      region: "Configured bucket jurisdiction",
    },
    {
      name: "Clerk",
      purpose: "Sign-in for senders who choose to create an account",
      data: "Name, email address and session tokens",
      region: "United States",
    },
    {
      name: "Google (Gemini)",
      purpose: "Optional message idea generator",
      data: "The occasion and relationship you type into the generator",
      region: "United States",
    },
    {
      name: "YouTube (Google)",
      purpose: "Optional background music embedded on a reveal page",
      data: "Standard embed requests; we do not store YouTube media",
      region: "United States",
    },
  ];
}
