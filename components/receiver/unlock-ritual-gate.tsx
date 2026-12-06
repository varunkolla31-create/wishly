"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Flame, Lock, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { UnlockRitual } from "@/lib/repos/types";

const RITUAL_COPY: Record<UnlockRitual, { label: string; hint: string }> = {
  "wax-seal": { label: "Break the wax seal", hint: "Tap the seal to crack it." },
  "blow-candles": { label: "Blow out the candles", hint: "Tap or blow to put them out." },
  "light-diyas": { label: "Light the five diyas", hint: "Tap each diya to light it." },
  "scratch-foil": { label: "Scratch the gold foil", hint: "Rub the foil to uncover the gate." },
};

/**
 * A small, self-contained ritual the receiver performs before the password box
 * appears. Completing it fires `onComplete` once; from then on the normal
 * password/quiz gate takes over. Every ritual has a keyboard/tap fallback and a
 * reduced-motion path that collapses animation but keeps the interaction.
 */
export function UnlockRitualGate({
  ritual,
  onComplete,
}: {
  ritual: UnlockRitual;
  onComplete: () => void;
}) {
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const firedRef = useRef(false);

  const complete = useCallback(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    setDone(true);
    window.setTimeout(onComplete, reduce ? 0 : 480);
  }, [onComplete, reduce]);

  const copy = RITUAL_COPY[ritual];

  if (done) {
    return (
      <p
        role="status"
        className="mt-6 flex items-center justify-center gap-2 text-sm text-ink-muted"
      >
        <Sparkles aria-hidden="true" className="size-4 text-gold" />
        {copy.label} — done. Opening…
      </p>
    );
  }

  return (
    <section className="mt-8" aria-label={copy.label}>
      <p className="text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        One small thing first
      </p>
      <h2 className="mt-1 text-center font-serif text-2xl italic text-ink">
        {copy.label}
      </h2>
      <p className="mt-1 text-center text-xs text-ink-muted">{copy.hint}</p>

      <div className="mt-5 flex justify-center">
        {ritual === "wax-seal" ? <WaxSeal onDone={complete} reduce={reduce} /> : null}
        {ritual === "blow-candles" ? <Candles onDone={complete} reduce={reduce} /> : null}
        {ritual === "light-diyas" ? <Diyas onDone={complete} reduce={reduce} /> : null}
        {ritual === "scratch-foil" ? <GoldFoil onDone={complete} /> : null}
      </div>
    </section>
  );
}

function WaxSeal({ onDone, reduce }: { onDone: () => void; reduce: boolean }) {
  const [cracked, setCracked] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        setCracked(true);
        onDone();
      }}
      aria-label="Break the wax seal"
      className="group relative flex size-28 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
    >
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle at 35% 30%, #E0657A, #9C1F3B 70%)",
          boxShadow: "0 14px 30px rgba(156,31,59,0.45)",
        }}
        animate={reduce ? undefined : { scale: [1, 1.04, 1] }}
        transition={{ duration: 2.2, repeat: Infinity }}
      />
      <motion.span
        className="relative text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90"
        animate={cracked && !reduce ? { scale: [1, 1.3], opacity: [1, 0] } : undefined}
        transition={{ duration: 0.4 }}
      >
        Wishly
      </motion.span>
      {cracked ? (
        <svg viewBox="0 0 100 100" className="absolute inset-0" aria-hidden="true">
          <path d="M50 6 L46 44 L56 52 L48 94" fill="none" stroke="#2A1018" strokeWidth="3" />
          <path d="M8 50 L40 48 L44 60" fill="none" stroke="#2A1018" strokeWidth="2.5" />
        </svg>
      ) : null}
    </button>
  );
}

function Candles({ onDone, reduce }: { onDone: () => void; reduce: boolean }) {
  const [lit, setLit] = useState([true, true, true]);
  const listeningRef = useRef<(() => void) | null>(null);

  useEffect(() => () => listeningRef.current?.(), []);

  function blowAll() {
    setLit([false, false, false]);
    onDone();
  }

  async function listen() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctor =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const context = new Ctor();
      const analyser = context.createAnalyser();
      context.createMediaStreamSource(stream).connect(analyser);
      analyser.fftSize = 512;
      const data = new Uint8Array(analyser.fftSize);
      let frame = 0;
      const stop = () => {
        cancelAnimationFrame(frame);
        stream.getTracks().forEach((track) => track.stop());
        void context.close().catch(() => undefined);
      };
      listeningRef.current = stop;
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let index = 0; index < data.length; index += 1) {
          const value = ((data[index] ?? 128) - 128) / 128;
          sum += value * value;
        }
        if (Math.sqrt(sum / data.length) > 0.11) {
          stop();
          blowAll();
          return;
        }
        frame = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Mic denied — the tap button still works.
    }
  }

  return (
    <div className="text-center">
      <div className="flex items-end justify-center gap-4">
        {lit.map((isLit, index) => (
          <button
            key={index}
            type="button"
            onClick={() => {
              const next = lit.slice();
              next[index] = false;
              setLit(next);
              if (next.every((value) => !value)) onDone();
            }}
            disabled={!isLit}
            aria-label={`Blow out candle ${index + 1}`}
            className="flex flex-col items-center focus-visible:outline-none"
          >
            {isLit ? (
              <motion.span
                className="mb-1 size-4 rounded-full"
                animate={reduce ? undefined : { scale: [1, 1.2, 1], opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 1, repeat: Infinity, delay: index * 0.15 }}
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,246,196,0.98), rgba(255,160,60,0.5) 55%, transparent 75%)",
                  filter: "drop-shadow(0 0 10px rgba(255,180,80,0.8))",
                }}
              />
            ) : (
              <span className="mb-1 h-2 w-1 rounded-full bg-white/20" />
            )}
            <span className="h-12 w-2.5 rounded-t-sm bg-gradient-to-b from-[#FFF9EC] to-[#E3C79E]" />
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={listen}
          className="min-h-9 rounded-full border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:bg-hover"
        >
          Use my microphone
        </button>
        <button
          type="button"
          onClick={blowAll}
          className="min-h-9 rounded-full bg-ink px-3 text-xs font-medium text-canvas"
        >
          Blow them out
        </button>
      </div>
    </div>
  );
}

function Diyas({ onDone, reduce }: { onDone: () => void; reduce: boolean }) {
  const [litCount, setLitCount] = useState(0);
  return (
    <div className="text-center">
      <div className="flex justify-center gap-3">
        {[0, 1, 2, 3, 4].map((index) => {
          const lit = index < litCount;
          return (
            <button
              key={index}
              type="button"
              onClick={() => {
                const next = Math.max(litCount, index + 1);
                setLitCount(next);
                if (next === 5) onDone();
              }}
              aria-label={`Light diya ${index + 1}`}
              aria-pressed={lit}
              className="flex flex-col items-center focus-visible:outline-none"
            >
              {lit ? (
                <motion.span
                  className="mb-1 size-3 rounded-full"
                  animate={reduce ? undefined : { scaleY: [1, 1.3, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  style={{
                    background: "radial-gradient(circle, #FFE9A8, #FF9A3C 60%, transparent 76%)",
                    filter: "drop-shadow(0 0 8px rgba(255,170,60,0.8))",
                  }}
                />
              ) : (
                <span className="mb-1 size-3 rounded-full border border-hairline" />
              )}
              <span
                className="h-6 w-8 rounded-b-[40%]"
                style={{
                  background: lit
                    ? "linear-gradient(180deg,#E8B25C,#B0701F)"
                    : "linear-gradient(180deg,#5A4B33,#3A2F20)",
                }}
              />
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-ink-muted">{litCount}/5 lit</p>
    </div>
  );
}

function GoldFoil({ onDone }: { onDone: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const context = canvas.getContext("2d");
    if (!context) return undefined;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = context.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, "#EDDBB0");
    gradient.addColorStop(0.5, "#D6C283");
    gradient.addColorStop(1, "#CBB27A");
    context.fillStyle = gradient;
    context.fillRect(0, 0, rect.width, rect.height);
    context.fillStyle = "rgba(72,54,20,0.7)";
    context.textAlign = "center";
    context.font = "600 12px system-ui, sans-serif";
    context.fillText("SCRATCH TO CONTINUE", rect.width / 2, rect.height / 2 + 4);
    return undefined;
  }, []);

  function scratch(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const rect = canvas.getBoundingClientRect();
    context.globalCompositeOperation = "destination-out";
    context.lineWidth = 34;
    context.lineCap = "round";
    context.beginPath();
    context.arc(clientX - rect.left, clientY - rect.top, 18, 0, Math.PI * 2);
    context.fill();
    context.globalCompositeOperation = "source-over";
  }

  function maybeReveal() {
    if (revealed) return;
    setRevealed(true);
    onDone();
  }

  return (
    <div className="text-center">
      <div
        ref={containerRef}
        className="relative mx-auto h-32 w-64 select-none overflow-hidden rounded-card"
      >
        <div className="flex h-full items-center justify-center bg-canvas text-sm text-ink-muted">
          <Lock aria-hidden="true" className="mr-2 size-4" />
          Unlocked
        </div>
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 size-full touch-none ${revealed ? "pointer-events-none opacity-0 transition-opacity" : ""}`}
          onPointerDown={(event) => {
            drawing.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            scratch(event.clientX, event.clientY);
          }}
          onPointerMove={(event) => {
            if (drawing.current) scratch(event.clientX, event.clientY);
          }}
          onPointerUp={() => {
            drawing.current = false;
            maybeReveal();
          }}
        />
      </div>
      <button
        type="button"
        onClick={maybeReveal}
        className="mt-3 min-h-9 rounded-full border border-hairline bg-surface px-4 text-xs font-medium text-ink hover:bg-hover"
      >
        <Flame aria-hidden="true" className="mr-1 inline size-3.5" />
        Reveal and continue
      </button>
    </div>
  );
}
