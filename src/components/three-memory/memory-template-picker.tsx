"use client";

import { useMemo, useState } from "react";
import { Pin } from "lucide-react";
import {
  MEMORY_ATMOSPHERES_PUBLIC,
  MEMORY_RIGS_PUBLIC,
  MEMORY_TEMPLATES,
  type MemoryRigId,
  type AtmosphereId,
  type MemoryTemplate,
} from "@/src/components/three-memory/catalog";
import { MemoryCardArt } from "@/src/components/three-memory/memory-card-art";
import { occasionLabel } from "@/lib/catalog/labels";
import { usePhotoPreview } from "@/src/context/PhotoPreviewContext";
import { cn } from "@/lib/utils/cn";

const ALL = "all";

const RIG_INDEX = new Map(MEMORY_RIGS_PUBLIC.map((item, index) => [item.id, index]));
const PRESET_INDEX = new Map(
  MEMORY_ATMOSPHERES_PUBLIC.map((item, index) => [item.id, index]),
);

/** Atmosphere-first order so a single mood shows one card from every scene. */
const MIXED = [...MEMORY_TEMPLATES].sort((a, b) => {
  const preset = (PRESET_INDEX.get(a.preset) ?? 0) - (PRESET_INDEX.get(b.preset) ?? 0);
  if (preset !== 0) return preset;
  return (RIG_INDEX.get(a.rig) ?? 0) - (RIG_INDEX.get(b.rig) ?? 0);
});

const pillBase =
  "inline-flex min-h-9 shrink-0 snap-start items-center rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral";

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        pillBase,
        active
          ? "border-ink bg-ink text-canvas"
          : "border-hairline bg-surface text-ink hover:bg-hover",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Scene × mood picker for the wizard's 3D Reel step. Filters the whole catalog
 * down with horizontal pill rows that scroll cleanly on mobile, keeps the
 * selected reel pinned (even when a filter hides it), and shows an honest
 * "Showing N of M" count.
 */
export function MemoryTemplatePicker({
  category,
  value,
  photos,
  onChange,
  onConfirm,
}: {
  category: string;
  value: string;
  photos?: string[];
  onChange: (template: MemoryTemplate) => void;
  /** Double-click a reel to select it and move on. */
  onConfirm?: (template: MemoryTemplate) => void;
}) {
  const [rig, setRig] = useState<string>(ALL);
  const [mood, setMood] = useState<string>(ALL);
  const { photos: galleryPhotos } = usePhotoPreview();
  const previewPhotos =
    photos && photos.length > 0
      ? photos
      : galleryPhotos.length > 0
        ? galleryPhotos
        : undefined;

  const selected = useMemo(
    () => MEMORY_TEMPLATES.find((template) => template.id === value) ?? null,
    [value],
  );
  const suggested = useMemo(
    () => new Set(MEMORY_TEMPLATES.filter((t) => t.categories.includes(category)).map((t) => t.id)),
    [category],
  );

  const filtered = useMemo(
    () =>
      MIXED.filter((template) => {
        if (rig !== ALL && template.rig !== rig) return false;
        if (mood !== ALL && template.preset !== mood) return false;
        return true;
      }),
    [rig, mood],
  );

  const selectedInFiltered = filtered.some((template) => template.id === value);
  const filtersActive = rig !== ALL || mood !== ALL;

  function reset() {
    setRig(ALL);
    setMood(ALL);
  }

  function choose(template: MemoryTemplate) {
    onChange(template);
  }

  function renderCard(template: MemoryTemplate, pinned = false) {
    const active = template.id === value;
    return (
      <li key={`${pinned ? "pin-" : ""}${template.id}`} className={pinned ? "col-span-2" : undefined}>
        <button
          type="button"
          onClick={() => choose(template)}
          onDoubleClick={() => {
            if (window.matchMedia("(pointer: coarse)").matches) return;
            choose(template);
            onConfirm?.(template);
          }}
          aria-pressed={active}
          title="Select this reel"
          className={cn(
            "block w-full rounded-card p-1 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral",
            active ? "bg-canvas ring-2 ring-coral" : "hover:bg-hover",
          )}
        >
          {pinned ? (
            <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-canvas">
              <Pin aria-hidden="true" className="size-2.5" />
              Selected
            </span>
          ) : null}
          <MemoryCardArt template={template} photos={previewPhotos} />
          <span className="mt-2 flex items-center gap-1.5 px-1 text-xs font-medium text-ink">
            {template.name}
            {suggested.has(template.id) ? (
              <span className="rounded-full bg-sand px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                Suggested
              </span>
            ) : null}
          </span>
          <span className="mt-0.5 block px-1 text-[11px] leading-snug text-ink-muted">
            {template.tagline}
          </span>
        </button>
      </li>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="text-body font-semibold text-ink">3D memory reel</h3>
          <p className="mt-1 text-caption text-ink-muted">
            Made for {occasionLabel(category).toLowerCase()}. Tap a reel to pick
            it; on desktop, double-click to select and continue.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-sand px-2.5 py-1 text-[11px] font-medium text-ink-muted">
          Showing {filtered.length} of {MEMORY_TEMPLATES.length} reels
          {filtersActive ? (
            <button
              type="button"
              onClick={reset}
              className="ml-2 font-semibold text-coral-strong underline underline-offset-2 hover:text-coral-hover"
            >
              Reset
            </button>
          ) : null}
        </span>
      </div>

      <div className="mt-3 space-y-2">
        <div
          role="group"
          aria-label="Filter by scene"
          className="-mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Pill active={rig === ALL} onClick={() => setRig(ALL)}>
            All scenes
          </Pill>
          {MEMORY_RIGS_PUBLIC.map((item) => (
            <Pill
              key={item.id}
              active={rig === item.id}
              onClick={() => setRig(item.id as MemoryRigId)}
            >
              {item.name.replace(/^3D\s+/, "")}
            </Pill>
          ))}
        </div>
        <div
          role="group"
          aria-label="Filter by mood"
          className="-mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Pill active={mood === ALL} onClick={() => setMood(ALL)}>
            All moods
          </Pill>
          {MEMORY_ATMOSPHERES_PUBLIC.map((item) => (
            <Pill
              key={item.id}
              active={mood === item.id}
              onClick={() => setMood(item.id as AtmosphereId)}
            >
              {item.name}
            </Pill>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-card border border-dashed border-hairline bg-surface px-5 py-8 text-center">
          <p className="text-sm text-ink-muted">
            No reels match that scene and mood together.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-3 inline-flex min-h-10 items-center rounded-full border border-hairline bg-canvas px-4 text-xs font-medium text-ink hover:bg-hover"
          >
            Show all reels
          </button>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {selected && !selectedInFiltered ? renderCard(selected, true) : null}
          {filtered.map((template) => renderCard(template))}
        </ul>
      )}
    </div>
  );
}
