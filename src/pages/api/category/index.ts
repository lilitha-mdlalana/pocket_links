import prisma from "@/lib/prisma";
import { NextApiRequest, NextApiResponse } from "next";
import { getAuthUser } from "@/utils/apiAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const user = await getAuthUser(req, res);

  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (req.method === "GET") {
    try {
      const categories = await prisma.category.findMany({
        where: {
          userId: user.id,
        },
        select: {
          id: true,
          name: true,
          _count: {
            select: {
              links: true,
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });

      return res.status(200).json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  if (req.method === "POST") {
    const { name } = req.body;

    // Validation
    if (!name || typeof name !== "string") {
      return res.status(400).json({ message: "Category name is required" });
    }

    const trimmedName = name.trim();

    if (trimmedName.length === 0) {
      return res.status(400).json({ message: "Category name cannot be empty" });
    }

    if (trimmedName.length > 50) {
      return res
        .status(400)
        .json({ message: "Category name must be 50 characters or less" });
    }

    try {
      // Check if category already exists for this user
      const existingCategory = await prisma.category.findFirst({
        where: {
          name: {
            equals: trimmedName,
            mode: "insensitive", // Case-insensitive comparison
          },
          userId: user.id,
        },
      });

      if (existingCategory) {
        return res.status(409).json({ message: "You already have a category with that name" });
      }

      // Create the category
      const newCategory = await prisma.category.create({
        data: {
          name: trimmedName,
          userId: user.id,
        },
        select: {
          id: true,
          name: true,
          _count: {
            select: {
              links: true,
            },
          },
        },
      });

      return res.status(201).json(newCategory);
    } catch (error) {
      console.error("Error creating category:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  if (req.method === "DELETE") {
    const { id } = req.query;

    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "Category ID is required" });
    }

    try {
      // Check if category exists and belongs to user
      const category = await prisma.category.findFirst({
        where: {
          id: id,
          userId: user.id,
        },
        include: {
          _count: {
            select: {
              links: true,
            },
          },
        },
      });

      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      // Links in the category stay saved; they just lose their category.
      await prisma.$transaction([
        prisma.link.updateMany({
          where: { categoryId: id, userId: user.id },
          data: { categoryId: null },
        }),
        prisma.category.delete({ where: { id } }),
      ]);

      return res.status(200).json({
        message: "Category deleted",
        uncategorizedLinks: category._count.links,
      });
    } catch (error) {
      console.error("Error deleting category:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  if (req.method === "PATCH") {
    const { id } = req.query;
    const { name } = req.body ?? {};

    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "Category ID is required" });
    }
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Name the category first" });
    }
    const trimmedName = name.trim();
    if (trimmedName.length > 50) {
      return res.status(400).json({ message: "Keep the category name under 50 characters" });
    }

    try {
      const category = await prisma.category.findFirst({ where: { id, userId: user.id } });
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      const clash = await prisma.category.findFirst({
        where: {
          userId: user.id,
          id: { not: id },
          name: { equals: trimmedName, mode: "insensitive" },
        },
      });
      if (clash) {
        return res.status(409).json({ message: "You already have a category with that name" });
      }

      const updated = await prisma.category.update({
        where: { id },
        data: { name: trimmedName },
        select: { id: true, name: true, _count: { select: { links: true } } },
      });
      return res.status(200).json(updated);
    } catch (error) {
      console.error("Error renaming category:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  return res.status(405).json({ message: "Method Not Allowed" });
}
