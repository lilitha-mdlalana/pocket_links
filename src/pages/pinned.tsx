import { GetServerSideProps } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import prisma from "@/lib/prisma";
import { SerializedLink } from "@/types/types";
import { Session } from "next-auth";
import Pinned from "@/containers/Pinned/Pinned";
import DashboardLayout from "@/layouts/DashboardLayout";

interface PinnedPageProps {
  links: SerializedLink[];
  error?: string;
}

function PinnedPage({ links, error }: PinnedPageProps) {
  return <Pinned links={links} error={error} />;
}

PinnedPage.Layout = DashboardLayout;

export default PinnedPage;

export const getServerSideProps: GetServerSideProps<PinnedPageProps> = async (
  context,
) => {
  const session: Session | null = await getServerSession(
    context.req,
    context.res,
    authOptions,
  );

  if (!session?.user?.email) {
    return {
      redirect: {
        destination: "/landing",
        permanent: false,
      },
    };
  }

  try {
    const links = await prisma.link.findMany({
      where: {
        user: { email: session.user.email },
        pinned: true,
      } as { user: { email: string }; pinned: boolean },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });

    const serializedLinks: SerializedLink[] = links.map((link) => {
      const l = link as typeof link & { pinned?: boolean; category: { id: string; name: string } | null };
      return {
        id: l.id,
        title: l.title,
        description: l.description,
        url: l.url,
        pinned: l.pinned ?? true,
        createdAt: l.createdAt.toISOString(),
        category: l.category ? { id: l.category.id, name: l.category.name } : null,
      };
    });

    return {
      props: {
        links: serializedLinks,
      },
    };
  } catch (err) {
    console.error("Error fetching pinned links:", err);
    return {
      props: {
        links: [],
        error: "Failed to load pinned links",
      },
    };
  }
};
