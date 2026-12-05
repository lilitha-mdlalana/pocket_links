import { NextApiHandler } from "next";
import NextAuth, { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import GitHubProvider from "next-auth/providers/github";
import prisma from "../../../lib/prisma";

const authHandler: NextApiHandler = (req, res) =>
  NextAuth(req, res, authOptions);
export default authHandler;

export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || process.env.GITHUB_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
    }),
  ],
  adapter: PrismaAdapter(prisma),
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user, account, profile }) {
      return true;
    },
    async redirect({ url, baseUrl }) {
      // Always redirect to dashboard after successful authentication
      if (url === baseUrl || url === baseUrl) {
        return baseUrl  ;
      }
      // If user was on landing page and signed in, redirect to dashboard
      if (url.includes("/landing")) {
        return baseUrl;
      }
      // For other relative URLs, allow them
      if (url.startsWith("/") && url.startsWith(baseUrl) === false) {
        return baseUrl;
      }
      // For absolute URLs on the same domain, allow them
      if (url.startsWith(baseUrl)) {
        return url;
      }
      // Default to dashboard
      return baseUrl;
    },
    async session({ session, user }) {
      return session;
    },
  },
};
