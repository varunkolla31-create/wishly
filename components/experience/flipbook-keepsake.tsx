"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { TypedMessage } from "@/components/reveal/typed-message";
import type { ExperienceContent } from "@/components/experience/types";

function countdownParts(target: string | null) {
  if (!target) return null;
  const ms = Date.parse(target) - Date.now();
  if (Number.isNaN(ms)) return null;
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    done: total === 0,
  };
}

export function FlipbookKeepsake({ content }: { content: ExperienceContent }) {
  const { palette } = content;
  const reduce = useReducedMotion();
  const [page, setPage] = useState(0);
  const [note, setNote] = useState("");
  const [rsvp, setRsvp] = useState<"yes" | "no" | null>(null);
  const [saved, setSaved] = useState(false);

  const countdown = useMemo(() => countdownParts(content.milestoneDate), [content.milestoneDate]);

  // Pages: cover, the letter, then one page per pair of photos.
  const photoPages: string[][] = [];
  for (let index = 0; index < content.photos.length; index += 2) {
    photoPages.push(content.photos.slice(index, index + 2).map((photo) => photo.url));
  }
  const totalPages = 2 + photoPages.length;

  function turn(delta: number) {
    setPage((current) => Math.min(totalPages - 1, Math.max(0, current + delta)));
  }

  return (
    <div className="relative overflow-hidden px-4 py-14" style={{ backgroundColor: palette.background }}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: `radial-gradient(70% 50% at 50% 10%, ${palette.accent}22 0%, transparent 70%)` }}
      />

      <div className="relative z-10 mx-auto max-w-2xl">
        {countdown && !countdown.done ? (
          <div className="mb-6 flex justify-center gap-2">
            {[
              ["Days", countdown.days],
              ["Hours", countdown.hours],
              ["Minutes", countdown.minutes],
            ].map(([label, value]) => (
              <div
                key={label as string}
                className="min-w-16 rounded-card px-3 py-2 text-center"
                style={{ backgroundColor: "rgba(255,255,255,0.06)", border: `1px solid ${palette.muted}33` }}
              >
                <span className="block font-mono text-xl" style={{ color: palette.text, fontVariantNumeric: "tabular-nums" }}>
                  {String(value).padStart(2, "0")}
                </span>
                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.1em]" style={{ color: palette.muted }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="flex items-center justify-center gap-2" style={{ perspective: 1600 }}>
          <button
            type="button"
            onClick={() => turn(-1)}
            disabled={page === 0}
            aria-label="Previous page"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border disabled:opacity-30"
            style={{ borderColor: `${palette.muted}55`, color: palette.text }}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>

          <motion.div
            key={page}
            initial={reduce ? false : { rotateY: page === 0 ? 0 : -18, opacity: 0.4 }}
            animate={{ rotateY: 0, opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative min-h-[380px] w-full max-w-md rounded-card p-6"
            style={{
              backgroundColor: palette.surface,
              boxShadow: "0 24px 50px rgba(0,0,0,0.4)",
              border: `1px solid ${palette.muted}33`,
              transformStyle: "preserve-3d",
            }}
          >
            <span aria-hidden="true" className="absolute inset-y-4 left-2 w-px" style={{ backgroundColor: `${palette.muted}33` }} />

            {page === 0 ? (
              <div className="flex min-h-[330px] flex-col items-center justify-center text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: palette.muted }}>
                  {content.category.replaceAll("-", " ")}
                </p>
                <h1 className="mt-3 font-serif text-3xl italic leading-tight sm:text-4xl" style={{ color: palette.text }}>
                  {content.title || "A keepsake for you"}
                </h1>
                <p className="mt-3 text-sm" style={{ color: palette.muted }}>
                  For {content.receiverName || "you"}
                </p>
                <span className="mt-8 inline-flex rounded-full px-4 py-2 text-xs" style={{ backgroundColor: "rgba(255,255,255,0.08)", color: palette.text }}>
                  Turn the page →
                </span>
              </div>
            ) : page === 1 ? (
              <div className="min-h-[330px]">
                <h2 className="font-serif text-2xl italic" style={{ color: palette.text }}>
                  The letter
                </h2>
                <div className="mt-3">
                  <TypedMessage text={content.message || "Your message will appear here."} />
                </div>
                {content.giftVoucherCode?.trim() ? (
                  <span className="mt-4 inline-flex rounded-full px-4 py-2 font-mono text-sm font-semibold" style={{ backgroundColor: "#D6C283", color: "#2A2114" }}>
                    {content.giftVoucherCode.trim()}
                  </span>
                ) : null}
              </div>
            ) : (
              <div className="min-h-[330px]">
                <h2 className="font-serif text-2xl italic" style={{ color: palette.text }}>
                  Memories
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {(photoPages[page - 2] ?? []).map((url, index) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={url + index}
                      src={url}
                      alt=""
                      className="aspect-[4/5] w-full rounded-media object-cover"
                      loading="lazy"
                    />
                  ))}
                </div>
              </div>
            )}

            <span className="absolute bottom-4 right-6 text-[11px]" style={{ color: palette.muted }}>
              {page + 1} / {totalPages}
            </span>
          </motion.div>

          <button
            type="button"
            onClick={() => turn(1)}
            disabled={page === totalPages - 1}
            aria-label="Next page"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border disabled:opacity-30"
            style={{ borderColor: `${palette.muted}55`, color: palette.text }}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div className="mt-8 rounded-card p-5" style={{ backgroundColor: "rgba(255,255,255,0.04)", border: `1px solid ${palette.muted}33` }}>
          <h3 className="text-sm font-medium" style={{ color: palette.text }}>
            Leave a note
          </h3>
          <p className="mt-1 text-xs" style={{ color: palette.muted }}>
            Optional RSVP and a short message for the sender.
          </p>
          <div className="mt-3 flex gap-2">
            {(["yes", "no"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRsvp(value)}
                aria-pressed={rsvp === value}
                className="min-h-10 rounded-full border px-4 text-xs font-medium"
                style={{
                  borderColor: rsvp === value ? palette.accent : `${palette.muted}55`,
                  backgroundColor: rsvp === value ? palette.accent : "transparent",
                  color: rsvp === value ? "#fff" : palette.text,
                }}
              >
                {value === "yes" ? "I'll be there" : "Can't make it"}
              </button>
            ))}
          </div>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value.slice(0, 280))}
            rows={3}
            placeholder="A line for them…"
            className="mt-3 w-full rounded-media border px-3 py-2 text-sm placeholder:opacity-60"
            style={{
              borderColor: `${palette.muted}55`,
              backgroundColor: "rgba(0,0,0,0.18)",
              color: palette.text,
            }}
          />
          <button
            type="button"
            onClick={() => setSaved(true)}
            className="mt-3 min-h-10 rounded-full px-5 text-xs font-medium text-white"
            style={{ backgroundColor: palette.accent }}
          >
            Save note
          </button>
          {saved ? (
            <p role="status" className="mt-2 text-xs" style={{ color: palette.muted }}>
              Saved on this device. (Sending notes back is coming with guestbook replies.)
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
