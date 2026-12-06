"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { TypedMessage } from "@/components/reveal/typed-message";
import type { ExperienceContent } from "@/components/experience/types";

const STARS = Array.from({ length: 42 }, (_, index) => ({
  x: (index * 37) % 100,
  y: (index * 61) % 100,
  size: 0.6 + ((index * 13) % 10) / 10,
  delay: (index % 9) * 0.35,
}));

const STEMS = [-34, -18, 0, 18, 34];

function Bouquet({ bloom }: { bloom: boolean }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 220 240" className="mx-auto mt-4 w-56" aria-hidden="true">
      {STEMS.map((dx, index) => {
        const sway = Math.sin(index) * 6;
        return (
          <motion.path
            key={dx}
            d={`M110 230 Q ${110 + dx * 0.4} 160 ${110 + dx} ${110 + sway}`}
            fill="none"
            stroke="#4E7A5E"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={reduce ? undefined : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: 0.1 * index }}
          />
        );
      })}
      {STEMS.map((dx, index) => {
        const sway = Math.sin(index) * 6;
        const cx = 110 + dx;
        const cy = 110 + sway;
        const scale = bloom ? 1 : 0;
        return (
          <motion.g
            key={`flower-${dx}`}
            initial={reduce ? undefined : { scale: 0, opacity: 0 }}
            animate={{ scale, opacity: bloom ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.25 + index * 0.12 }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
          >
            {[0, 72, 144, 216, 288].map((angle) => (
              <ellipse
                key={angle}
                cx={cx + Math.cos((angle * Math.PI) / 180) * 9}
                cy={cy + Math.sin((angle * Math.PI) / 180) * 9}
                rx="7"
                ry="11"
                fill={index % 2 === 0 ? "#F2B8C6" : "#EAD7A0"}
                transform={`rotate(${angle} ${cx + Math.cos((angle * Math.PI) / 180) * 9} ${cy + Math.sin((angle * Math.PI) / 180) * 9})`}
                opacity={0.92}
              />
            ))}
            <circle cx={cx} cy={cy} r="5" fill="#E7C15A" />
          </motion.g>
        );
      })}
    </svg>
  );
}

export function StarryBouquet({ content }: { content: ExperienceContent }) {
  const { palette } = content;
  const reduce = useReducedMotion();
  const [started, setStarted] = useState(false);

  return (
    <div className="relative overflow-hidden px-4 py-16" style={{ backgroundColor: palette.background }}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: `linear-gradient(180deg, ${palette.surface} 0%, ${palette.background} 60%)` }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map((star, index) => (
          <motion.span
            key={index}
            className="absolute rounded-full bg-white"
            style={{ left: `${star.x}%`, top: `${star.y}%`, width: `${star.size * 3}px`, height: `${star.size * 3}px` }}
            animate={reduce ? { opacity: 0.7 } : { opacity: [0.15, 0.9, 0.15] }}
            transition={{ duration: 3.2, repeat: Infinity, delay: star.delay }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-2xl text-center">
        {!started ? (
          <div className="flex min-h-[70vh] flex-col items-center justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: palette.muted }}>
              For {content.receiverName || "you"}
            </p>
            <h1 className="mt-3 font-serif text-4xl italic leading-tight sm:text-5xl" style={{ color: palette.text }}>
              {content.title || "Something bloomed for you"}
            </h1>
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="mt-10 inline-flex min-h-12 items-center rounded-full px-7 text-sm font-medium text-white"
              style={{ backgroundColor: palette.accent, boxShadow: `0 0 40px ${palette.accent}66` }}
            >
              Open under the stars
            </button>
          </div>
        ) : (
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.8 }}
          >
            <h2 className="font-serif text-3xl italic leading-tight sm:text-4xl" style={{ color: palette.text }}>
              {content.title || "For you"}
            </h2>
            <Bouquet bloom />
            <div className="mt-6 rounded-card p-6 text-left" style={{ backgroundColor: "rgba(255,255,255,0.04)", border: `1px solid ${palette.muted}33` }}>
              <TypedMessage text={content.message || "Your message will appear here."} />
            </div>
            {content.photos.length > 0 ? (
              <div className="mt-6 grid grid-cols-3 gap-2">
                {content.photos.slice(0, 6).map((photo, index) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={photo.key}
                    src={photo.url}
                    alt={`Photo ${index + 1}`}
                    className="aspect-square w-full rounded-media object-cover"
                    loading="lazy"
                  />
                ))}
              </div>
            ) : null}
          </motion.div>
        )}
      </div>
    </div>
  );
}
