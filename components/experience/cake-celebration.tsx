"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Mic, Wind } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TypedMessage } from "@/components/reveal/typed-message";
import type { ExperienceContent } from "@/components/experience/types";

const CANDLES = [0.34, 0.5, 0.66];

function Backdrop({ palette }: { palette: ExperienceContent["palette"] }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage: `radial-gradient(75% 55% at 50% 22%, ${palette.accent}33 0%, transparent 68%)`,
      }}
    />
  );
}

function Cake({ lit }: { lit: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto mt-6 h-56 w-64" style={{ perspective: 700 }}>
      <div
        className="absolute inset-x-0 bottom-0 h-44 rounded-[22px]"
        style={{
          background: "linear-gradient(180deg,#F8D9C6 0%,#E9B49B 58%,#C98A6E 100%)",
          boxShadow: "0 30px 50px rgba(0,0,0,0.45), inset 0 10px 22px rgba(255,255,255,0.25)",
          transform: "rotateX(12deg)",
        }}
      >
        <div className="absolute inset-x-4 top-5 h-4 rounded-full bg-white/70" />
        <div className="absolute inset-x-4 top-[52%] h-1.5 rounded-full bg-white/40" />
        <div className="absolute inset-x-4 top-[72%] h-1.5 rounded-full bg-white/30" />
        <div className="absolute bottom-3 left-1/2 h-3 w-40 -translate-x-1/2 rounded-full bg-black/20 blur-sm" />
      </div>

      {CANDLES.map((left, index) => (
        <div
          key={left}
          className="absolute bottom-40 flex flex-col items-center"
          style={{ left: `${left * 100}%`, transform: "translateX(-50%)" }}
        >
          {lit ? (
            <motion.span
              aria-hidden="true"
              className="mb-1 size-5 rounded-full"
              animate={
                reduce
                  ? { opacity: 1 }
                  : { scale: [1, 1.15, 1], opacity: [0.85, 1, 0.85] }
              }
              transition={{ duration: 1.1, repeat: Infinity, delay: index * 0.2 }}
              style={{
                background:
                  "radial-gradient(circle, rgba(255,246,196,0.98) 0%, rgba(255,176,72,0.6) 46%, rgba(255,140,40,0) 74%)",
                filter: "drop-shadow(0 0 12px rgba(255,180,80,0.8))",
              }}
            />
          ) : (
            <span aria-hidden="true" className="mb-1 h-3 w-1 rounded-full bg-white/20 blur-[1px]" />
          )}
          <span className="h-12 w-3 rounded-t-sm bg-gradient-to-b from-[#FFF9EC] to-[#E3C79E]" />
        </div>
      ))}
    </div>
  );
}

export function CakeCelebration({ content }: { content: ExperienceContent }) {
  const { palette } = content;
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(true);
  const [opened, setOpened] = useState(false);
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState("");
  const cleanupRef = useRef<(() => void) | null>(null);
  const doneRef = useRef(false);

  useEffect(() => () => cleanupRef.current?.(), []);

  function celebrate() {
    if (doneRef.current) return;
    doneRef.current = true;
    setLit(false);
    setStatus("Candles out. Make a wish.");
    if (!reduce) {
      void import("canvas-confetti")
        .then(({ default: confetti }) =>
          confetti({
            particleCount: 140,
            spread: 80,
            startVelocity: 36,
            origin: { y: 0.6 },
            colors: [palette.accent, "#D6C283", "#FFFFFF"],
            disableForReducedMotion: true,
          }),
        )
        .catch(() => undefined);
    }
    window.setTimeout(() => setOpened(true), 720);
  }

  async function listenForBlow() {
    if (listening || !lit) return;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("Blowing isn't supported here — tap the candles instead.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) {
        stream.getTracks().forEach((track) => track.stop());
        setStatus("Blowing isn't supported here — tap the candles instead.");
        return;
      }
      const context = new AudioContextClass();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      let frame = 0;
      let stopped = false;
      const stop = () => {
        stopped = true;
        window.cancelAnimationFrame(frame);
        stream.getTracks().forEach((track) => track.stop());
        void context.close().catch(() => undefined);
        cleanupRef.current = null;
      };
      cleanupRef.current = stop;
      const tick = () => {
        if (stopped) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let index = 0; index < data.length; index += 1) {
          const value = ((data[index] ?? 128) - 128) / 128;
          sum += value * value;
        }
        if (Math.sqrt(sum / data.length) > 0.11) {
          stop();
          window.setTimeout(celebrate, 160);
          return;
        }
        frame = window.requestAnimationFrame(tick);
      };
      setListening(true);
      setStatus("Listening… blow gently toward the mic.");
      tick();
    } catch {
      setListening(false);
      setStatus("Microphone access was blocked. Tap the candles instead.");
    }
  }

  return (
    <div className="relative">
      <Backdrop palette={palette} />

      {!opened ? (
        <div className="relative z-10 flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: palette.muted }}>
            For {content.receiverName || "you"}
          </p>
          <h1 className="mt-3 font-serif text-4xl italic leading-tight sm:text-5xl" style={{ color: palette.text }}>
            Make a wish, {content.receiverName || "friend"}.
          </h1>

          <button
            type="button"
            onClick={celebrate}
            aria-label="Blow out the candles"
            className="rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            style={{ ["--tw-ring-color" as string]: palette.accent }}
          >
            <Cake lit={lit} />
          </button>

          <p role="status" aria-live="polite" className="mt-5 text-sm" style={{ color: palette.muted }}>
            {status || "Tap the cake or blow into the mic to blow out the candles."}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={listenForBlow}
              disabled={listening || !lit}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-xs font-medium disabled:opacity-50"
              style={{ borderColor: `${palette.muted}55`, color: palette.text }}
            >
              <Mic aria-hidden="true" className="size-3.5" />
              {listening ? "Listening…" : "Use my microphone"}
            </button>
            <button
              type="button"
              onClick={celebrate}
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-medium text-white"
              style={{ backgroundColor: palette.accent }}
            >
              <Wind aria-hidden="true" className="size-3.5" />
              Blow them out
            </button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.8 }}
          className="relative z-10 mx-auto max-w-2xl px-4 py-14"
        >
          <div
            className="rounded-card p-6 text-center"
            style={{ backgroundColor: "rgba(255,255,255,0.06)", border: `1px solid ${palette.muted}33` }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: palette.muted }}>
              Inside the envelope
            </p>
            <h2 className="mt-2 font-serif text-3xl italic leading-tight sm:text-4xl" style={{ color: palette.text }}>
              {content.title || "A letter for you"}
            </h2>
            <div className="mt-4 text-left">
              <TypedMessage text={content.message || "Your message will appear here."} />
            </div>
             {content.giftVoucherCode?.trim() ? (
              <span
                className="mt-5 inline-flex rounded-full px-4 py-2 font-mono text-sm font-semibold tracking-[0.08em]"
                style={{ backgroundColor: "#D6C283", color: "#2A2114" }}
              >
                {content.giftVoucherCode.trim()}
              </span>
            ) : null}
          </div>

          {content.photos.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-3">
              {content.photos.slice(0, 6).map((photo, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={photo.key}
                  src={photo.url}
                  alt={`Photo ${index + 1}`}
                  className="aspect-[4/5] w-full rounded-media object-cover"
                  loading="lazy"
                />
              ))}
            </div>
          ) : null}
        </motion.div>
      )}
    </div>
  );
}
