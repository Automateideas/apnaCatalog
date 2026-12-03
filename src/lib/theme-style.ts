import {
  Anek_Latin,
  Archivo,
  Baloo_2,
  Bodoni_Moda,
  Bricolage_Grotesque,
  DM_Sans,
  Eczar,
  Figtree,
  Fraunces,
  Hind,
  Instrument_Serif,
  Manrope,
  Outfit,
  Plus_Jakarta_Sans,
  Sora,
  Space_Grotesk,
  Teko,
  Unbounded,
  Young_Serif,
} from "next/font/google";
import type { Accent, FontKey, Theme } from "@/lib/themes";
import { isDark, themeColors } from "@/lib/theme-colors";

/*
  Fonts for the business page themes: a modern library, each with a clear job.
    Sans:     Plus Jakarta Sans, Manrope, DM Sans, Figtree, Outfit, Sora, Space Grotesk, Anek
    Display:  Bricolage Grotesque, Unbounded, Archivo (condensed), Teko (signboard), Baloo 2 (rounded)
    Serif:    Fraunces, Instrument Serif, Bodoni Moda, Young Serif, Eczar (Indian)
  They are not preloaded: the browser downloads a font only when the theme on the page uses
  it, so a page loads just its own two fonts. Fonts without Devanagari fall back to Anek
  Devanagari (loaded for every page in the root layout), so Hindi names keep a modern voice.
*/
const anek = Anek_Latin({ display: "swap", preload: false, subsets: ["latin"], axes: ["wdth"] });
const archivo = Archivo({ display: "swap", preload: false, subsets: ["latin"], axes: ["wdth"] });
const baloo = Baloo_2({ display: "swap", preload: false, subsets: ["latin", "devanagari"] });
const bodoni = Bodoni_Moda({ display: "swap", preload: false, subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ display: "swap", preload: false, subsets: ["latin"], axes: ["wdth"] });
const dmsans = DM_Sans({ display: "swap", preload: false, subsets: ["latin"] });
const eczar = Eczar({ display: "swap", preload: false, subsets: ["latin", "devanagari"] });
const figtree = Figtree({ display: "swap", preload: false, subsets: ["latin"] });
const fraunces = Fraunces({ display: "swap", preload: false, subsets: ["latin"] });
const grotesk = Space_Grotesk({ display: "swap", preload: false, subsets: ["latin"] });
const hind = Hind({ display: "swap", preload: false, subsets: ["latin", "devanagari"], weight: ["400", "500", "600", "700"] });
const instrument = Instrument_Serif({ display: "swap", preload: false, subsets: ["latin"], weight: "400" });
const jakarta = Plus_Jakarta_Sans({ display: "swap", preload: false, subsets: ["latin"] });
const manrope = Manrope({ display: "swap", preload: false, subsets: ["latin"] });
const outfit = Outfit({ display: "swap", preload: false, subsets: ["latin"] });
const sora = Sora({ display: "swap", preload: false, subsets: ["latin"] });
const teko = Teko({ display: "swap", preload: false, subsets: ["latin", "devanagari"] });
const unbounded = Unbounded({ display: "swap", preload: false, subsets: ["latin"] });
const youngserif = Young_Serif({ display: "swap", preload: false, subsets: ["latin"], weight: "400" });

const FONTS: Record<FontKey, { style: { fontFamily: string } }> = {
  anek, archivo, baloo, bodoni, bricolage, dmsans, eczar, figtree, fraunces, grotesk, hind,
  instrument, jakarta, manrope, outfit, sora, teko, unbounded, youngserif,
};

/** A font stack that still shows Hindi well when the theme font has no Devanagari. */
export function fontStack(key: FontKey): string {
  return `${FONTS[key].style.fontFamily}, var(--font-app-hindi), ui-sans-serif, system-ui, sans-serif`;
}

const CARD: Record<Theme["card"], { border: string; shadow: string }> = {
  border: { border: "1px solid var(--t-border)", shadow: "none" },
  // A soft, wide shadow with a hairline edge, as modern app cards have.
  shadow: {
    border: "1px solid rgb(0 0 0 / 0.05)",
    shadow: "0 1px 2px rgb(16 24 40 / 0.04), 0 12px 32px -12px rgb(16 24 40 / 0.14)",
  },
  flat: { border: "0 solid transparent", shadow: "none" },
  outline: { border: "1px solid var(--t-border)", shadow: "inset 0 0 0 3px var(--t-surface), inset 0 0 0 4px var(--t-border)" },
  pop: { border: "2px solid var(--t-border)", shadow: "4px 4px 0 var(--t-border)" },
  // For dark themes: a hairline edge, a faint top highlight and a deep shadow, so cards lift off the page.
  glow: {
    border: "1px solid var(--t-border)",
    shadow: "inset 0 1px 0 rgb(255 255 255 / 0.06), 0 18px 40px -18px rgb(0 0 0 / 0.7)",
  },
};

/**
 * The CSS variables of a theme. Business page components read only these, so one set of
 * components draws every theme. It also re-points the shadcn colours, so sheets, inputs and
 * dialogs on the page follow the theme too. Every text colour is contrast-checked in
 * theme-colors.ts, so prices, links and button labels read in every theme and accent.
 */
export function themeVars(theme: Theme, accent: Accent): Record<string, string> {
  const k = themeColors(theme, accent);
  const card = CARD[theme.card];
  return {
    "--t-bg": k.bg,
    "--t-surface": k.surface,
    "--t-text": k.text,
    "--t-muted": k.muted,
    "--t-border": k.border,
    "--t-radius": theme.radius.card,
    "--t-btn-radius": theme.radius.button,
    "--t-photo-radius": theme.radius.photo,
    "--t-card-border": card.border,
    "--t-shadow": card.shadow,
    "--t-font-head": fontStack(theme.fonts.heading),
    "--t-font-body": fontStack(theme.fonts.body),
    "--t-head-weight": String(theme.heading.weight),
    "--t-head-case": theme.heading.uppercase ? "uppercase" : "none",
    "--t-head-tracking": theme.heading.tracking ?? "normal",
    "--t-head-stretch": theme.heading.stretch ?? "normal",
    "--p": k.primary,
    "--pd": k.primaryDark,
    "--ps": k.soft,
    "--pt": k.onPrimary,
    // Accent-coloured text and outlines (prices, links, outline buttons).
    "--pa": k.accentText,
    // shadcn components
    "--background": k.bg,
    "--foreground": k.text,
    "--card": k.surface,
    "--card-foreground": k.text,
    "--popover": k.surface,
    "--popover-foreground": k.text,
    "--muted": k.soft,
    "--muted-foreground": k.muted,
    "--border": !theme.dark && isDark(k.border) ? "#d6d3d1" : k.border,
    "--input": theme.dark ? k.border : "#cbd5e1",
    "--primary": k.primary,
    "--primary-foreground": k.onPrimary,
    "--ring": k.primary,
  };
}

/**
 * The variables as one CSS rule, e.g. for `:root` so portalled sheets get them. A theme is
 * light or dark by its own design, so there is no dark-mode variant of the rule.
 */
export function themeCss(selector: string, theme: Theme, accent: Accent): string {
  const body = Object.entries(themeVars(theme, accent))
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
  return `${selector}{${body}}`;
}
