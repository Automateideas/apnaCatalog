import type { Accent, Theme } from "@/lib/themes";

/*
  The colours of a business page theme, as CSS variables, with readable text guaranteed.

  Themes and accents are hand-picked, and a business can also pick its own accent colour.
  Not every pair reads well: a mid green is fine as a button but too faint as text on a dark
  page, and a light accent needs dark text on it. So every colour that is used as text is
  checked against the backgrounds it sits on and, if it is too faint, moved towards black or
  white until it passes (WCAG AA, 4.5:1). The hue stays, so the theme keeps its look.

  Pure functions only (no fonts, no Next.js), so scripts can audit every theme with them.
*/

export const MIN_TEXT_CONTRAST = 4.5;

type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  return "#" + [r, g, b].map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0")).join("");
}

/** Mix `a` towards `b` by `amount` (0 = a, 1 = b). */
export function mix(a: string, b: string, amount: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * amount) as Rgb);
}

function luminance(hex: string): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** True for dark colours like #1c1917. */
export function isDark(hex: string): boolean {
  return luminance(hex) < 0.18;
}

/**
 * `color` itself when it reads on every one of `backgrounds`, else the nearest shade of it
 * (towards white on dark backgrounds, towards black on light ones) that does.
 */
export function readableOn(color: string, backgrounds: string[], min = MIN_TEXT_CONTRAST): string {
  const passes = (c: string) => backgrounds.every((bg) => contrast(c, bg) >= min);
  if (passes(color)) return color;
  const target = backgrounds.every(isDark) ? "#ffffff" : "#000000";
  for (let step = 1; step <= 20; step++) {
    const c = mix(color, target, step / 20);
    if (passes(c)) return c;
  }
  return target;
}

/** Text for on top of `bg`: the preferred colour when it reads, else white or near-black. */
export function textOn(bg: string, preferred?: string): string {
  if (preferred && contrast(preferred, bg) >= MIN_TEXT_CONTRAST) return preferred;
  return contrast("#ffffff", bg) >= contrast("#111111", bg) ? "#ffffff" : "#111111";
}

export type ThemeColors = {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primaryDark: string;
  soft: string;
  /** Text on `primary` (buttons, badges). */
  onPrimary: string;
  /** Accent used as text or outline: prices, links, outline buttons. */
  accentText: string;
};

/**
 * The theme's colours with every text colour made readable. A theme is either light or dark
 * by design (dark ones have their own entries in themes.ts), so the visitor's dark mode does
 * not change it.
 */
export function themeColors(theme: Theme, accent: Accent): ThemeColors {
  const c = theme.colors;
  const { bg, surface, border } = c;
  const soft = accent.soft;

  const text = readableOn(c.text, [bg, surface, soft]);
  const muted = readableOn(c.muted, [bg, surface]);
  // A light accent (yellow, lime: it wants dark text on it) cannot be text on a light page,
  // so the page text colour stands in. Every other accent is nudged until it reads.
  const lightAccentOnLightPage = !theme.dark && isDark(accent.on);
  const accentText = readableOn(lightAccentOnLightPage ? c.text : accent.primary, [bg, surface, soft]);

  // Buttons: some mid colours (violet, sage) read with neither white nor black text on them.
  // Those are deepened just enough for white text; the hue stays.
  let primary = accent.primary;
  let onPrimary = textOn(primary, accent.on);
  if (contrast(onPrimary, primary) < MIN_TEXT_CONTRAST) {
    primary = readableOn(primary, ["#ffffff"]);
    onPrimary = "#ffffff";
  }
  const primaryDark = primary === accent.primary ? accent.dark : mix(primary, "#000000", 0.15);

  return { bg, surface, text, muted, border, primary, primaryDark, soft, onPrimary, accentText };
}
