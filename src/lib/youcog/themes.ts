/** Home look modes. Purely visual; saved in localStorage. Default "ghost" = original look. */
import { useEffect, useState } from "react";

/**
 * Seasonal Thanksgiving look. Kept in the code for the Look picker when this
 * is true, but it is no longer the default after the holiday.
 */
export const THANKSGIVING_THEME_ON = false;

/**
 * Seasonal Happy Holidays look. Uses and extends the Winter visual. Flip this
 * to false after the holidays to drop the festive default and greeting; the
 * Winter look stays in the picker without a greeting.
 */
export const HOLIDAYS_THEME_ON = false;

/**
 * Seasonal Christmas look. Extends the Winter visual with a Santa hat, festive
 * lights and a "Merry Christmas" greeting, and becomes the default look.
 * After Christmas, flip this to false to rotate back to the Winter / Happy
 * Holidays look (whatever HOLIDAYS_THEME_ON says); stored "christmas" picks
 * then fall back to the current default.
 */
export const CHRISTMAS_THEME_ON = false;

/**
 * Seasonal New Year look. Extends the Winter visual with a party hat, fireworks,
 * confetti and sparkle accents and a "Happy New Year" greeting, and becomes
 * the default look. After New Year's, flip NEWYEAR_THEME_ON to false to rotate
 * back to plain Winter; stored "newyear" picks then fall back to the current
 * default.
 */
export const NEWYEAR_THEME_ON = true;

export type ThemeId = "ghost" | "thanksgiving" | "christmas" | "newyear" | "autumn" | "winter" | "spring" | "summer";

/** Visual look plus an optional seasonal greeting. Add or change a greeting here when the season changes. */
export type ThemeDef = {
  id: ThemeId;
  label: string;
  icon: string;
  greeting?: string;
};

const CORE_THEMES: ThemeDef[] = [
  { id: "ghost", label: "Ghost", icon: "👻" },
  { id: "autumn", label: "Autumn", icon: "🍂" },
  { id: "winter", label: "Winter", icon: "❄️" },
  { id: "spring", label: "Spring", icon: "🌸" },
  { id: "summer", label: "Summer", icon: "☀️" },
];

const THANKSGIVING_THEME: ThemeDef = {
  id: "thanksgiving",
  label: "Thanksgiving",
  icon: "🦃",
  greeting: "Happy Thanksgiving",
};

const CHRISTMAS_THEME: ThemeDef = {
  id: "christmas",
  label: "Christmas",
  icon: "🎄",
  greeting: "Merry Christmas",
};

const NEWYEAR_THEME: ThemeDef = {
  id: "newyear",
  label: "New Year",
  icon: "🎆",
  greeting: "Happy New Year 2027",
};

function seasonalThemes(): ThemeDef[] {
  let themes = CORE_THEMES.map((t) =>
    // While Christmas is on, Winter is plain Winter (no Holidays label or greeting).
    t.id === "winter" && HOLIDAYS_THEME_ON && !CHRISTMAS_THEME_ON
      ? { ...t, label: "Holidays", greeting: "Happy Holidays" }
      : t,
  );
  if (CHRISTMAS_THEME_ON) themes = [themes[0], CHRISTMAS_THEME, ...themes.slice(1)];
  if (NEWYEAR_THEME_ON) themes = [themes[0], NEWYEAR_THEME, ...themes.slice(1)];
  return THANKSGIVING_THEME_ON
    ? [themes[0], THANKSGIVING_THEME, ...themes.slice(1)]
    : themes;
}

export const THEMES: ThemeDef[] = seasonalThemes();

export function themeDef(id: ThemeId): ThemeDef | undefined {
  return THEMES.find((t) => t.id === id);
}

/** Seasonal greeting for the active look, or null when that look has none. */
export function themeGreeting(id: ThemeId): string | null {
  return themeDef(id)?.greeting ?? null;
}

export const THEME_KEY = "youcog:theme";
const EVT = "youcog:theme";
export const DEFAULT_THEME: ThemeId = NEWYEAR_THEME_ON
  ? "newyear"
  : CHRISTMAS_THEME_ON
  ? "christmas"
  : HOLIDAYS_THEME_ON
  ? "winter"
  : THANKSGIVING_THEME_ON
    ? "thanksgiving"
    : "ghost";

export const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

/** Map a stored look to one the current season still offers. */
export function resolveTheme(v: unknown): ThemeId {
  if (v === "thanksgiving" && !THANKSGIVING_THEME_ON) return DEFAULT_THEME;
  if (v === "christmas" && !CHRISTMAS_THEME_ON) return DEFAULT_THEME;
  if (v === "newyear" && !NEWYEAR_THEME_ON) return DEFAULT_THEME;
  return isTheme(v) ? v : DEFAULT_THEME;
}

export function readTheme(): ThemeId {
  try {
    const v = localStorage.getItem(THEME_KEY);
    const next = resolveTheme(v);
    if (v && v !== next) {
      try { localStorage.setItem(THEME_KEY, next); } catch { /* private mode */ }
    }
    return next;
  } catch {
    return DEFAULT_THEME;
  }
}

export function setTheme(t: ThemeId) {
  try { localStorage.setItem(THEME_KEY, t); } catch { /* private mode */ }
  window.dispatchEvent(new Event(EVT));
}

/** Keep a theme-* class and data-theme on <html> so CSS can key off the look. */
export function applyThemeClass(theme: ThemeId) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  for (const id of ["ghost", "thanksgiving", "christmas", "newyear", "autumn", "winter", "spring", "summer"]) {
    root.classList.toggle(`theme-${id}`, id === theme);
  }
  root.dataset.theme = theme;
}

export function useTheme(): ThemeId {
  const [t, set] = useState<ThemeId>(DEFAULT_THEME);
  useEffect(() => {
    const f = () => {
      const next = readTheme();
      set(next);
      applyThemeClass(next);
    };
    f();
    window.addEventListener(EVT, f);
    window.addEventListener("storage", f);
    return () => {
      window.removeEventListener(EVT, f);
      window.removeEventListener("storage", f);
    };
  }, []);
  return t;
}
