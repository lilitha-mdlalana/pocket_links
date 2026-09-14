import { createHash, randomBytes } from "crypto";
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { User } from "@prisma/client";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import prisma from "@/lib/prisma";

export const TOKEN_PREFIX = "plk_";

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateToken(): string {
  return TOKEN_PREFIX + randomBytes(32).toString("hex");
}

/**
 * Resolves the authenticated user for an API request.
 * Accepts either a bearer API token (extension) or a NextAuth session cookie (web app).
 */
export async function getAuthUser(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<User | null> {
  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    if (!token.startsWith(TOKEN_PREFIX)) return null;
    return prisma.user.findUnique({
      where: { apiTokenHash: hashToken(token) },
    });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.email) return null;

  return prisma.user.findUnique({
    where: { email: session.user.email },
  });
}
