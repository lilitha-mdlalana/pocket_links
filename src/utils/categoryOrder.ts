import prisma from "@/lib/prisma";

/** The user's category ids in creation order, for stable category colours. */
export async function getCategoryOrder(email: string): Promise<string[]> {
  const cats = await prisma.category.findMany({
    where: { user: { email } },
    select: { id: true },
    orderBy: { id: "asc" },
  });
  return cats.map((c) => c.id);
}
