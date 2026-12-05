import prisma from "@/lib/prisma";

/**
 * Returns the URL if it parses and uses http or https, otherwise null. Saved
 * links render as clickable hrefs, so other schemes (javascript:, data:,
 * file:) are refused at the API, whatever client sent them.
 */
export function parseHttpUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? trimmed : null;
  } catch {
    return null;
  }
}

/** True when the category exists and belongs to this user. */
export async function ownsCategory(userId: string, categoryId: string): Promise<boolean> {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId },
    select: { id: true },
  });
  return category !== null;
}
