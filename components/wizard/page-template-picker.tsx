"use client";

import { TemplatePreview } from "@/components/marketing/template-preview";
import { TEMPLATES } from "@/lib/catalog/templates";
import type { TemplateDefinition } from "@/lib/catalog/types";
import { cn } from "@/lib/utils/cn";

/**
 * The four interactive page templates, plus the eight classic letter layouts.
 * Selecting a card sets `templateId`, which drives the receiver's reveal page.
 */
export function PageTemplatePicker({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (template: TemplateDefinition) => void;
  className?: string;
}) {
  const interactive = TEMPLATES.filter((template) => template.experience);
  const classic = TEMPLATES.filter((template) => !template.experience);

  return (
    <div className={cn("space-y-5", className)}>
      <div>
        <h3 className="text-sm font-medium text-ink">Interactive page</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          How the receiver opens the wish. These add a small ritual — candles,
          a seal, a blooming bouquet or a flip-book.
        </p>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {interactive.map((template) => {
            const active = template.id === value;
            return (
              <li key={template.id}>
                <button
                  type="button"
                  onClick={() => onChange(template)}
                  aria-pressed={active}
                  className={cn(
                    "block w-full rounded-card p-1 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral",
                    active ? "bg-canvas ring-2 ring-coral" : "hover:bg-hover",
                  )}
                >
                  <TemplatePreview template={template} />
                  <span className="mt-2 block px-1 text-xs font-medium text-ink">
                    {template.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h3 className="text-sm font-medium text-ink">Classic letter page</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          A quieter page: the letter, your photos and the reel, no extra steps.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {classic.map((template) => {
            const active = template.id === value;
            return (
              <li key={template.id}>
                <button
                  type="button"
                  onClick={() => onChange(template)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors",
                    active
                      ? "border-ink bg-ink text-canvas"
                      : "border-hairline bg-surface text-ink hover:bg-hover",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full ring-1 ring-black/10"
                    style={{ backgroundColor: template.palette.accent }}
                  />
                  {template.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
