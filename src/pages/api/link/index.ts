import { NextApiRequest, NextApiResponse } from "next";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getAuthUser } from "@/utils/apiAuth";
import { ownsCategory, parseHttpUrl } from "@/utils/linkValidation";

const MAX_DESCRIPTION_LENGTH = 200;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const user = await getAuthUser(req, res);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const { title, description, url: rawUrl, categoryId } = req.body;

  if (!rawUrl || typeof rawUrl !== "string") {
    return res.status(400).json({ message: "A URL is required" });
  }
  const url = parseHttpUrl(rawUrl);
  if (!url) {
    return res.status(400).json({ message: "Enter a web address that starts with http:// or https://" });
  }
  if (categoryId !== undefined && categoryId !== null && categoryId !== "") {
    if (typeof categoryId !== "string" || !(await ownsCategory(user.id, categoryId))) {
      return res.status(400).json({ message: "Category not found" });
    }
  }

  // Title is optional: fall back to the site's domain.
  let fallbackTitle = url;
  try {
    fallbackTitle = new URL(url).hostname.replace(/^www\./, "");
  } catch {}
  const finalTitle =
    typeof title === "string" && title.trim() ? title.trim() : fallbackTitle;

  try {
    const result = await prisma.link.create({
      data: {
        title: finalTitle,
        description:
          typeof description === "string"
            ? description.slice(0, MAX_DESCRIPTION_LENGTH)
            : description,
        url,
        ...(categoryId ? { category: { connect: { id: categoryId } } } : {}),
        user: {
          connect: {
            id: user.id,
          },
        },
      },
    });

    return res.status(200).json(result);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({ message: "Link already saved" });
    }
    console.error("Failed to create link:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
