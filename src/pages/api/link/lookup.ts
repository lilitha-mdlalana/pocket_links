import { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/lib/prisma";
import { getAuthUser } from "@/utils/apiAuth";

// Duplicate detection for the extension: is this URL already saved by this user?
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const user = await getAuthUser(req, res);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const url = req.query.url;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ message: "url query param is required" });
  }

  try {
    const link = await prisma.link.findFirst({
      where: { url, userId: user.id },
      include: { category: { select: { id: true, name: true } } },
    });

    if (!link) {
      return res.status(404).json({ message: "Not found" });
    }

    return res.status(200).json(link);
  } catch (error) {
    console.error("Failed to look up link:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
