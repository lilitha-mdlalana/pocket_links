import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import prisma from "@/lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "PATCH" && req.method !== "DELETE") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.email) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const id = req.query.id as string;
  if (!id) {
    return res.status(400).json({ message: "Link ID is required" });
  }

  if (req.method === "DELETE") {
    try {
      const link = await prisma.link.findFirst({
        where: {
          id,
          user: { email: session.user.email },
        },
      });

      if (!link) {
        return res.status(404).json({ message: "Link not found" });
      }

      await prisma.link.delete({ where: { id } });
      return res.status(200).json({ message: "Link deleted" });
    } catch (error) {
      console.error("Failed to delete link:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  const body = req.body as {
    title?: string;
    description?: string;
    url?: string;
    categoryId?: string | null;
    pinned?: boolean;
  };

  try {
    const link = await prisma.link.findFirst({
      where: {
        id,
        user: { email: session.user.email },
      },
    });

    if (!link) {
      return res.status(404).json({ message: "Link not found" });
    }

    const updateData: {
      title?: string;
      description?: string;
      url?: string;
      categoryId?: string | null;
      pinned?: boolean;
    } = {};

    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.url !== undefined) updateData.url = body.url;
    if (body.categoryId !== undefined) updateData.categoryId = body.categoryId || null;
    if (body.pinned !== undefined) updateData.pinned = body.pinned;

    const updated = await prisma.link.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    return res.status(200).json(updated);
  } catch (error) {
    console.error("Failed to update link:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
