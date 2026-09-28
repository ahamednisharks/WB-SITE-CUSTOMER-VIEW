/**
 * Festival theme switch. Pick a theme below, then rebuild and redeploy — the
 * whole site (colours, greeting, decorations) follows this one value.
 */

export const Themes = {
  Normal: 1,
  NewYear: 2,
  Eid: 3,
} as const;

export type ThemeId = (typeof Themes)[keyof typeof Themes];

// ============================================================
// CHANGE THIS LINE to switch the theme:
//   1 = Normal · 2 = NewYear · 3 = Eid
//   (or Themes.Normal / Themes.NewYear / Themes.Eid)
// ============================================================
export const currentTheme: ThemeId = Themes.Normal;

// The name used for `data-theme` on <html> and the theme blocks in globals.css.
const THEME_NAMES = {
  1: "normal",
  2: "new-year",
  3: "eid",
} as const;

export type ThemeName = (typeof THEME_NAMES)[ThemeId];

export const themeName: ThemeName = THEME_NAMES[currentTheme];

// Greeting per theme (null = no greeting). `splash` replaces the intro's
// "Baked in …" tagline; `banner` is a line added to the top of the offer banner.
const GREETINGS: Record<ThemeId, { splash: string; banner: string } | null> = {
  1: null,
  2: {
    splash: "Happy New Year",
    banner: "Happy New Year 2027! Ring it in with something sweet.",
  },
  3: {
    splash: "Eid Mubarak",
    banner: "Eid Mubarak! Sweets & cakes for your Eid table.",
  },
};

export const greeting = GREETINGS[currentTheme];
