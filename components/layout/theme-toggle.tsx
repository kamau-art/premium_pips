"use client";

import { useEffect, useState } from "react";

const THEME_CHANGE_EVENT = "themechange";
type Theme = "dark" | "daylight";

function currentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "daylight";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("daylight");

  useEffect(() => {
    const sync = () => setTheme(currentTheme());
    sync();
    window.addEventListener(THEME_CHANGE_EVENT, sync);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, sync);
  }, []);

  const daylight = theme === "daylight";
  const nextTheme: Theme = daylight ? "dark" : "daylight";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={daylight}
      aria-label={daylight ? "Switch to dark theme" : "Switch to daylight theme"}
      onClick={() => {
        document.documentElement.setAttribute("data-theme", nextTheme);
        localStorage.setItem("theme", nextTheme);
        window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
      }}
      className="flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-overlay)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:border-[var(--accent)]"
    >
      <span className="hidden sm:inline">{daylight ? "Daylight" : "Ink"}</span>
      <span className="relative inline-flex h-5 w-9 items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-base)]">
        <span className={`inline-block h-3.5 w-3.5 rounded-full bg-[var(--accent)] transition-transform ${daylight ? "translate-x-[18px]" : "translate-x-[3px]"}`} />
      </span>
    </button>
  );
}
