import { NextApiRequest, NextApiResponse } from "next";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getAuthUser } from "@/utils/apiAuth";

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

  const { title, description, url, categoryId } = req.body;

  try {
    const result = await prisma.link.create({
      data: {
        title,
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
