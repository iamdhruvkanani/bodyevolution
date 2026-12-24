"use client";

import { useId, useSyncExternalStore, type MouseEvent } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "be-theme";
const DURATION = 750;
const EASING = "cubic-bezier(0.65, 0, 0.2, 1)";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const getServerTheme = (): Theme => "light";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#071c37" : "#ffffff");
}

/** A coral ring that travels along the edge of the expanding circle. */
function playRipple(x: number, y: number, radius: number) {
  const ring = document.createElement("div");
  Object.assign(ring.style, {
    position: "fixed",
    left: `${x - radius}px`,
    top: `${y - radius}px`,
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
    borderRadius: "50%",
    border: "3px solid var(--accent)",
    boxShadow: "0 0 60px 8px var(--accent), inset 0 0 60px 8px var(--accent)",
    pointerEvents: "none",
    zIndex: "2147483647",
  } as Partial<CSSStyleDeclaration>);
  document.body.appendChild(ring);
  const anim = ring.animate(
    [
      { transform: "scale(0)", opacity: 0.9 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: DURATION, easing: EASING, fill: "forwards" },
  );
  anim.onfinish = anim.oncancel = () => ring.remove();
}

/**
 * Switching themes plays a circular reveal that grows from the button
 * (View Transitions API), with a coral ring on its edge. The sun morphs into a
 * moon. Falls back to an instant switch where unsupported or for reduced motion.
 */
export function ThemeToggle() {
  const mask = useId(); // a page can hold two of these, one of them hidden
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  function toggle(e: MouseEvent<HTMLButtonElement>) {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !document.startViewTransition) {
      applyTheme(next);
      return;
    }

    // Origin = centre of the button (also right for keyboard activation).
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: DURATION, easing: EASING, pseudoElement: "::view-transition-new(root)" },
        );
        playRipple(x, y, radius);
      })
      .catch(() => {});
  }

  return (
    <button
      type="button"
      onClick={toggle}
      role="switch"
      aria-checked={theme === "dark"}
      aria-label="Dark mode"
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="theme-toggle"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tt-icon">
        <defs>
          <mask id={mask}>
            <rect x="0" y="0" width="24" height="24" fill="#fff" />
            <circle className="tt-moon-cut" cx="19" cy="5" r="6.5" fill="#000" />
          </mask>
        </defs>
        <g mask={`url(#${mask})`}>
          <circle className="tt-core" cx="12" cy="12" r="8" fill="currentColor" />
        </g>
        <g className="tt-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="1.5" x2="12" y2="3.5" />
          <line x1="12" y1="20.5" x2="12" y2="22.5" />
          <line x1="1.5" y1="12" x2="3.5" y2="12" />
          <line x1="20.5" y1="12" x2="22.5" y2="12" />
          <line x1="4.6" y1="4.6" x2="6" y2="6" />
          <line x1="18" y1="18" x2="19.4" y2="19.4" />
          <line x1="4.6" y1="19.4" x2="6" y2="18" />
          <line x1="18" y1="6" x2="19.4" y2="4.6" />
        </g>
      </svg>
    </button>
  );
}
