// Colour tokens. Components use `T.*`, which point at CSS variables, so every
// value switches between the light ("paper") and dark ("night print")
// palettes defined below. The variables are written in theme.ts.

type Palette = Record<keyof typeof LIGHT, string>;

// Light: warm off-white paper, ink type, one yellow highlighter.
export const LIGHT = {
  bg: "#f7f5ef",
  sidebar: "#f2efe7",
  surface: "#fffdf8", // inputs, menus, modals, grid cards
  surfaceHover: "#ece9e0",
  rowHover: "#f0ede5",
  activeNavBg: "transparent",
  border: "#dedad0",
  borderHover: "#c9c4b8",
  // Outlines on fields and clickable things: ≥3:1 against bg and surface.
  inputBorder: "#8a867c",
  inputBorderHover: "#6e6a61",
  controlBorder: "#8a867c",
  text: "#1c1b19",
  // Secondary text: ≥4.9:1 on every light surface.
  muted: "#66635b",
  // Primary actions are ink; text on them is paper.
  accent: "#1c1b19",
  accentHover: "#3a3833",
  onAccent: "#f7f5ef",
  accentSoft: "#ebe7dc",
  // The highlighter: active place, pinned titles. Ink text on it.
  mark: "#ffe14d",
  onMark: "#1c1b19",
  // The rule under a page heading.
  rule: "#1c1b19",
  // Focus rings are ink by day and paper at night.
  focus: "#1c1b19",
  danger: "#b3261e",
  dangerFill: "#b3261e",
  dangerFillHover: "#8f1d17",
  warning: "#8a5a00",
  success: "#23744b",
};

// Dark: the same print at night. Warm near-black paper, light type; the
// highlighter and the pastel tags keep their ink text.
export const DARK: Palette = {
  bg: "#171614",
  sidebar: "#131210",
  surface: "#1f1d1a",
  surfaceHover: "#2a2824",
  rowHover: "#1d1b18",
  activeNavBg: "transparent",
  border: "#2e2b27",
  borderHover: "#3d3a34",
  inputBorder: "#7b776d",
  inputBorderHover: "#9a958a",
  controlBorder: "#7b776d",
  text: "#eeebe3",
  muted: "#a6a297",
  accent: "#eeebe3",
  accentHover: "#ffffff",
  onAccent: "#171614",
  accentSoft: "#2a2824",
  mark: "#f0cf3a",
  onMark: "#1c1b19",
  rule: "#8a867c",
  focus: "#eeebe3",
  danger: "#f07a6a",
  dangerFill: "#c0392b",
  dangerFillHover: "#a5301f",
  warning: "#e0a43a",
  success: "#6cc08f",
};

const cssVar = (key: string) => `var(--pl-${key})`;

export const T = Object.fromEntries(Object.keys(LIGHT).map((k) => [k, cssVar(k)])) as Palette;

/** Ink text on any pastel tag, in both modes. */
export const TAG_TEXT = "#1c1b19";

// Category tints: pastel tag colours, each ≥8.9:1 with ink text. Yellow is not
// here: it belongs to the highlighter.
export const TINTS = {
  pink: "#ff9ec6",
  blue: "#94cdfb",
  green: "#93e0a5",
  orange: "#ffb877",
  lilac: "#c9b0ff",
  teal: "#86dccf",
  stone: "#d2cbbb",
} as const;

export type TintName = keyof typeof TINTS;

const ORDER: TintName[] = ["pink", "blue", "green", "orange", "lilac", "teal", "stone"];

export interface Tint {
  /** Tag background and swatch colour. */
  fill: string;
  /** Text on the fill. */
  text: string;
}

/**
 * A category's tint comes from its place in creation order (cuid ids sort by
 * creation time), so the first seven categories never share a colour. Pass the
 * user's category ids sorted ascending; without them, fall back to a hash.
 */
export function categoryTint(id: string, order?: string[]): Tint {
  let index = order ? order.indexOf(id) : -1;
  if (index < 0) {
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
    index = Math.abs(hash);
  }
  return { fill: TINTS[ORDER[index % ORDER.length]], text: TAG_TEXT };
}

/** The highlighter as a tint, for Pinned. */
export const PINNED_TINT: Tint = { fill: T.mark, text: T.onMark };

/** CSS variable declarations for one palette, for theme.ts. */
export function paletteVars(p: Palette) {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(p)) vars[`--pl-${k}`] = v;
  return vars;
}
