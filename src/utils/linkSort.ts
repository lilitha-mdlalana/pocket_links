// Sort options shared by the link lists and their getServerSideProps.
export const SORTS = {
  newest: { label: "Newest first", orderBy: [{ createdAt: "desc" as const }] },
  oldest: { label: "Oldest first", orderBy: [{ createdAt: "asc" as const }] },
  title: { label: "Title A–Z", orderBy: [{ title: "asc" as const }, { createdAt: "desc" as const }] },
  pinned: {
    label: "Pinned first",
    orderBy: [{ pinned: "desc" as const }, { createdAt: "desc" as const }],
  },
};

export type SortKey = keyof typeof SORTS;

export function parseSort(value: unknown): SortKey {
  return typeof value === "string" && value in SORTS ? (value as SortKey) : "newest";
}

// Page numbers from the URL: at least 1, never NaN.
export function parsePage(value: unknown): number {
  const n = parseInt(String(value ?? "1"), 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}
