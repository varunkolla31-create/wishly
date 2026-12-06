"use client";

import { PlayCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

export interface DemoSwitchItem {
  id: string;
  label: string;
  blurb: string;
  password: string;
}

/**
 * Compact "try a live demo" switcher for the hero. Each tab is a real, permanent
 * demo wish; the password is shown so anyone can step through the receiver flow.
 */
export function DemoSwitcher({ demos }: { demos: DemoSwitchItem[] }) {
  const [active, setActive] = useState(demos[0]?.id ?? "");
  const current = demos.find((demo) => demo.id === active) ?? demos[0];

  if (!current) return null;

  return (
    <div className="mt-4 rounded-card border border-hairline bg-surface/70 p-3 backdrop-blur-md">
      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        <PlayCircle aria-hidden="true" className="size-3.5" />
        Try a live demo
      </p>

      <div
        role="tablist"
        aria-label="Live demo wishes"
        className="-mx-1 mt-2 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {demos.map((demo) => {
          const isActive = demo.id === current.id;
          return (
            <button
              key={demo.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(demo.id)}
              className={cn(
                "inline-flex min-h-8 shrink-0 snap-start items-center rounded-full border px-3 text-xs font-medium transition-colors",
                isActive
                  ? "border-ink bg-ink text-canvas"
                  : "border-hairline bg-canvas text-ink-muted hover:bg-hover hover:text-ink",
              )}
            >
              {demo.label}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-ink-muted">
          {current.blurb}
          <span className="ml-1.5 inline-flex rounded-full bg-gold/25 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
            Password: {current.password}
          </span>
        </p>
        <Link
          href={`/w/${current.id}`}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-coral-strong px-3.5 text-xs font-medium text-white transition-colors hover:bg-coral-strong-hover"
        >
          Open demo
        </Link>
      </div>
    </div>
  );
}
