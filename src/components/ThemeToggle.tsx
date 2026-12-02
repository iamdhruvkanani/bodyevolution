"use client";

/**
 * Markup is identical on server and client (the right icon is chosen by CSS
 * from the data-theme attribute the init script sets before paint), so there
 * is no hydration mismatch when a visitor has saved the dark theme.
 */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("be-theme", next);
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  }

  const icon = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    "aria-hidden": true,
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      className="grid size-11 place-items-center rounded-full border border-line-strong text-foreground transition-colors hover:border-accent"
    >
      {/* Moon: shown in light theme */}
      <svg {...icon} className="theme-light-only">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      {/* Sun: shown in dark theme */}
      <svg {...icon} className="theme-dark-only">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
