"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const clamp = (n: number) => Math.min(96, Math.max(4, n));

/**
 * Before / after comparison. Drag the handle (mouse or finger), press the
 * arrow keys on it, or tap anywhere on the picture to move the divider. When it
 * first scrolls into view the handle nudges once to show it can be moved.
 * Without photos it shows designed placeholders (the story data says "sample").
 */
export function BeforeAfter({
  before,
  after,
  sample = false,
  label,
}: {
  before?: string;
  after?: string;
  sample?: boolean;
  /** For screen readers, e.g. "Aarav S., before and after" */
  label: string;
}) {
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const moveTo = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setPos(clamp(((clientX - r.left) / r.width) * 100));
  };

  // One gentle nudge the first time it is on screen (not for reduced motion)
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timers.push(setTimeout(() => setPos(36), 500), setTimeout(() => setPos(64), 1150), setTimeout(() => setPos(50), 1800));
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") setPos((p) => clamp(p - 5));
    else if (e.key === "ArrowRight") setPos((p) => clamp(p + 5));
    else if (e.key === "Home") setPos(4);
    else if (e.key === "End") setPos(96);
    else return;
    e.preventDefault();
  }

  const ease = dragging ? "" : "transition-[left,clip-path] duration-500 ease-out";

  return (
    <div
      ref={box}
      onClick={(e) => moveTo(e.clientX)}
      className="relative aspect-[4/5] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl bg-panel [touch-action:pan-y]"
    >
      {/* AFTER: the full picture underneath */}
      <div className="absolute inset-0">
        {after ? (
          <Image src={after} alt="" fill sizes="(min-width: 1024px) 40vw, 92vw" className="object-cover" draggable={false} />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(70% 60% at 75% 20%, rgb(219 70 66 / 0.5), transparent 70%), linear-gradient(165deg, #12386a, #071c37)" }}
          >
            {/* Labels sit at the middle of their own half so the divider never cuts through them */}
            <p className="absolute left-[75%] top-[62%] -translate-x-1/2 whitespace-nowrap text-xs font-bold uppercase tracking-[0.22em] text-white/45">After photo</p>
          </div>
        )}
      </div>

      {/* BEFORE: on top, cut off at the divider */}
      <div className={`absolute inset-0 ${ease}`} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before ? (
          <Image src={before} alt="" fill sizes="(min-width: 1024px) 40vw, 92vw" className="object-cover" draggable={false} />
        ) : (
          <div className="absolute inset-0" style={{ background: "linear-gradient(165deg, #3a4658, #1c2533)" }}>
            <p className="absolute left-[25%] top-[62%] -translate-x-1/2 whitespace-nowrap text-xs font-bold uppercase tracking-[0.22em] text-white/40">Before photo</p>
          </div>
        )}
      </div>

      <span className="pointer-events-none absolute left-4 top-4 rounded-[3px] bg-black/60 px-2.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-white">Before</span>
      <span className="pointer-events-none absolute right-4 top-4 rounded-[3px] bg-accent px-2.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-white">After</span>
      {sample && (
        <span className="pointer-events-none absolute bottom-4 left-4 rounded-[3px] bg-white/90 px-2.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-[#071c37]">Sample</span>
      )}

      {/* Divider + handle */}
      <div className={`pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.15)] ${ease}`} style={{ left: `${pos}%` }} />
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${label}: drag to compare`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`Showing ${Math.round(pos)} percent before`}
        onKeyDown={onKey}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        onPointerMove={(e) => dragging && moveTo(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className={`absolute top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-[3px] bg-accent text-white shadow-[0_10px_24px_-6px_rgb(0_0_0/0.5)] outline-offset-4 [touch-action:none] ${ease}`}
        style={{ left: `${pos}%` }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
        </svg>
      </div>
    </div>
  );
}
