import { extendTheme } from "@chakra-ui/react";
// Self-hosted from the `geist` package (next/font/local) so builds never fetch
// from Google Fonts — a bad response there used to fail the whole build.
import { GeistSans as geist } from "geist/font/sans";
// Figures and machine strings only: dates, counts, tokens, URLs.
import { GeistMono as geistMono } from "geist/font/mono";
import { DARK, LIGHT, T, paletteVars } from "@/styles/tokens";

// One plain print sans for everything people read and operate.

const sans = `${geist.style.fontFamily}, system-ui, -apple-system, "Segoe UI", sans-serif`;

const statusColor: Record<string, string> = {
  success: T.success,
  error: T.danger,
  warning: T.warning,
  info: T.muted,
  loading: T.muted,
};

export const theme = extendTheme({
  config: {
    // Follow the device until the visitor picks a mode from the account menu.
    initialColorMode: "system",
    useSystemColorMode: false,
  },
  fonts: {
    body: sans,
    heading: sans,
    mono: `${geistMono.style.fontFamily}, ui-monospace, monospace`,
  },
  shadows: {
    outline: `0 0 0 2px ${T.focus}`,
  },
  components: {
    // Toasts render as solid Alerts: a paper card with the status in its border
    // and icon, never a pastel fill.
    Alert: {
      variants: {
        solid: (props: { status?: string }) => {
          const accent = statusColor[props.status ?? "info"] ?? T.muted;
          return {
            container: {
              bg: T.surface,
              color: T.text,
              border: "1px solid",
              borderColor: accent,
              borderRadius: "6px",
              fontSize: "sm",
              boxShadow: "0 6px 20px -8px rgba(29, 26, 22, 0.35)",
            },
            icon: { color: accent },
            spinner: { color: accent },
          };
        },
      },
    },
    Modal: {
      baseStyle: {
        overlay: { bg: "rgba(20, 18, 16, 0.55)" },
      },
    },
    Drawer: {
      baseStyle: {
        overlay: { bg: "rgba(20, 18, 16, 0.55)" },
      },
    },
    Menu: {
      baseStyle: {
        list: { boxShadow: "0 8px 24px -10px rgba(29, 26, 22, 0.35)" },
      },
    },
  },
  styles: {
    global: {
      ":root, body.chakra-ui-light": { ...paletteVars(LIGHT), colorScheme: "light" },
      "body.chakra-ui-dark": { ...paletteVars(DARK), colorScheme: "dark" },
      "html, body": {
        bg: T.bg,
        color: T.text,
        fontFeatureSettings: "'tnum' 0",
      },
      // Selecting text is highlighting it.
      "::selection": {
        bg: T.mark,
        color: T.onMark,
      },
      "*": {
        scrollbarColor: `${T.borderHover} transparent`,
      },
      "input, textarea": {
        caretColor: T.text,
      },
      a: {
        textUnderlineOffset: "3px",
      },
    },
  },
});
