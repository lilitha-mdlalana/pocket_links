import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import prisma from "@/lib/prisma";
import { generateToken, hashToken } from "@/utils/apiAuth";

// Session-only route: an API token must never be able to mint or revoke tokens.
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.email) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (req.method === "GET") {
    try {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { apiTokenCreatedAt: true },
      });
      return res.status(200).json({
        hasToken: !!user?.apiTokenCreatedAt,
        createdAt: user?.apiTokenCreatedAt ?? null,
      });
    } catch (error) {
      console.error("Failed to fetch token status:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  if (req.method === "POST") {
    try {
      const token = generateToken();
      await prisma.user.update({
        where: { email: session.user.email },
        data: {
          apiTokenHash: hashToken(token),
          apiTokenCreatedAt: new Date(),
        },
      });
      // Plaintext returned once; only the hash is stored.
      return res.status(201).json({ token });
    } catch (error) {
      console.error("Failed to generate token:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  if (req.method === "DELETE") {
    try {
      await prisma.user.update({
        where: { email: session.user.email },
        data: { apiTokenHash: null, apiTokenCreatedAt: null },
      });
      return res.status(200).json({ message: "Token revoked" });
    } catch (error) {
      console.error("Failed to revoke token:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  return res.status(405).json({ message: "Method Not Allowed" });
}
