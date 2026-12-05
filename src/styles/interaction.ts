import { T } from "@/styles/tokens";

export const focusRing = {
  outline: `2px solid ${T.focus}`,
  outlineOffset: "2px",
  boxShadow: "none",
};

// Small icon buttons keep their look, but get a 44px hit area on touch screens.
export const coarseTarget = {
  "@media (pointer: coarse)": { minWidth: "44px", minHeight: "44px" },
};

// Hidden until the row is hovered or focused, and always shown on touch screens
// (which have no hover). Pass true to keep it visible, e.g. as a state marker.
export const revealStyles = (alwaysVisible = false) => ({
  opacity: alwaysVisible ? 1 : 0,
  transition: "opacity 0.15s",
  "[role=group]:hover &, [role=group]:focus-within &": { opacity: 1 },
  "@media (hover: none)": { opacity: 1 },
});
