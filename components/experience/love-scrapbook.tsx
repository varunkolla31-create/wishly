"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { TypedMessage } from "@/components/reveal/typed-message";
import type { ExperienceContent } from "@/components/experience/types";

function DraggablePhoto({
  src,
  index,
  caption,
}: {
  src: string;
  index: number;
  caption?: string;
}) {
  const reduce = useReducedMotion();
  const tilt = (index % 2 === 0 ? -1 : 1) * (2 + (index % 3));
  const left = (index % 2 === 0 ? 4 : 52) + ((index * 7) % 10);
  const top = Math.floor(index / 2) * 210 + 20;

  return (
    <motion.figure
      drag={!reduce}
      dragMomentum={false}
      dragElastic={0.18}
      whileDrag={{ scale: 1.04, zIndex: 30, cursor: "grabbing" }}
      initial={reduce ? false : { opacity: 0, y: 22, rotate: tilt }}
      whileInView={{ opacity: 1, rotate: tilt }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 130, damping: 16 }}
      className="absolute w-[42%] cursor-grab touch-none bg-white p-2 pb-8 shadow-[0_16px_30px_rgba(0,0,0,0.18)]"
      style={{ left: `${left}%`, top }}
    >
      <span
        aria-hidden="true"
        className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#EBD9A8]/80"
        style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="aspect-[4/5] w-full object-cover" loading="lazy" />
      <figcaption className="mt-2 text-center font-serif text-xs italic text-[#6B4B3A]">
        {caption ?? "remember this"}
      </figcaption>
    </motion.figure>
  );
}

export function LoveScrapbook({ content }: { content: ExperienceContent }) {
  const { palette } = content;
  const reduce = useReducedMotion();
  const [opened, setOpened] = useState(false);

  return (
    <div className="relative overflow-hidden px-4 py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: `radial-gradient(70% 50% at 50% 12%, ${palette.accent}22 0%, transparent 70%)` }}
      />

      <div className="relative z-10 mx-auto max-w-2xl">
        {!opened ? (
          <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: palette.muted }}>
              A letter for {content.receiverName || "you"}
            </p>

            <motion.button
              type="button"
              onClick={() => setOpened(true)}
              aria-label="Open the letter"
              className="group relative mt-8 focus-visible:outline-none"
              style={{ perspective: 1000 }}
              whileHover={reduce ? undefined : { scale: 1.02 }}
              whileTap={reduce ? undefined : { scale: 0.99 }}
            >
              <motion.div
                className="relative h-56 w-80 rounded-md bg-[#FBF3E4] shadow-[0_24px_50px_rgba(0,0,0,0.28)]"
                animate={reduce ? undefined : { rotateX: -6 }}
              >
                <div className="absolute inset-0 rounded-md border border-[#E3D2B4]" />
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 origin-top rounded-md bg-[#F4E7D0]"
                  style={{ height: "100%" }}
                  animate={reduce ? undefined : { rotateX: [-4, 4, -4] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                />
                <span
                  className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] text-white"
                  style={{ backgroundColor: palette.accent, boxShadow: "0 8px 20px rgba(0,0,0,0.28)" }}
                >
                  Wax seal
                </span>
              </motion.div>
              <span className="mt-6 block text-sm font-medium" style={{ color: palette.text }}>
                Tap to break the seal
              </span>
            </motion.button>
          </div>
        ) : (
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduce ? 0 : 0.7 }}
          >
            <div
              className="rounded-card p-6 text-center"
              style={{ backgroundColor: "rgba(255,255,255,0.55)", border: `1px solid ${palette.muted}33` }}
            >
              <h1 className="font-serif text-3xl italic leading-tight sm:text-4xl" style={{ color: palette.text }}>
                {content.title || "For you, always"}
              </h1>
              <div className="mt-4 text-left">
                <TypedMessage text={content.message || "Your message will appear here."} />
              </div>
            </div>

            <p className="mt-6 text-center text-xs" style={{ color: palette.muted }}>
              Drag the photos around — they&apos;re yours to arrange.
            </p>

            <div
              className="relative mt-4 min-h-[420px] rounded-card"
              style={{ backgroundColor: palette.surface }}
            >
              {content.photos.length > 0 ? (
                content.photos.slice(0, 6).map((photo, index) => (
                  <DraggablePhoto key={photo.key} src={photo.url} index={index} />
                ))
              ) : (
                <div className="flex min-h-[420px] items-center justify-center p-8 text-center text-sm" style={{ color: palette.muted }}>
                  Add photos to see your scrapbook fill up.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
