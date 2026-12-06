/**
 * Turns a category slug into a readable label.
 *
 * The three card sites used `category.replaceAll("-", " ")`, which produced
 * "Baby Shower Newborn" and "Mothers Fathers Day" — missing the joiners and the
 * apostrophes the catalog uses. Looking the slug up in the occasion catalog
 * (the single source of truth) gives the exact name; anything not in the
 * catalog falls back to a readable title-case form.
 */
import { getOccasion } from "@/lib/catalog/occasions";

export function occasionLabel(slug: string, fallback?: string): string {
  const known = getOccasion(slug);
  if (known) return known.name;

  const base = (fallback ?? slug)
    .replaceAll("-", " ")
    .replace(/\s+/g, " ")
    .trim();
  return base.replace(/\b\w/g, (char) => char.toUpperCase());
}
