import { TINTS } from "@/styles/tokens";

// Fallback avatars (sites without a favicon) use the pastel category tints, so
// they sit in the same print as the tags. Ink text reads on every one.
const AVATAR_COLORS: string[] = Object.values(TINTS);

export function getInitials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return title.slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function getAvatarColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// White or near-black text, whichever reads better on the avatar colour.
export function getReadableTextColor(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  const onWhite = 1.05 / (L + 0.05);
  const onDark = (L + 0.05) / 0.0533; // #0b0b0b
  return onWhite >= onDark ? "#ffffff" : "#0b0b0b";
}

// "example.com/page" -> "https://example.com/page". Leaves full URLs alone.
export function normalizeUrl(raw: string): string {
  const v = raw.trim();
  if (!v || /^[a-z][a-z0-9+.-]*:/i.test(v)) return v;
  if (/^[^\s/]+\.[^\s/]+/.test(v)) return `https://${v.replace(/^\/\//, "")}`;
  return v;
}

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

export function formatDate(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    const sameYear = d.getFullYear() === new Date().getFullYear();
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      ...(sameYear ? {} : { year: "numeric" }),
    });
  } catch {
    return "";
  }
}
