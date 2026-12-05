import { GetServerSideProps } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import prisma from "@/lib/prisma";
import { SerializedLink } from "@/types/types";
import { Session } from "next-auth";
import Pinned from "@/containers/Pinned/Pinned";
import DashboardLayout from "@/layouts/DashboardLayout";
import { SORTS, parseSort } from "@/utils/linkSort";
import { sessionProp } from "@/utils/session";
import { getCategoryOrder } from "@/utils/categoryOrder";

interface PinnedPageProps {
  links: SerializedLink[];
  categoryOrder?: string[];
  error?: string;
  session?: Session | null;
}

function PinnedPage({ links, categoryOrder, error }: PinnedPageProps) {
  return <Pinned links={links} categoryOrder={categoryOrder} error={error} />;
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
      orderBy: SORTS[parseSort(context.query.sort)].orderBy,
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
        session: sessionProp(session),
        categoryOrder: await getCategoryOrder(session.user.email),
        links: serializedLinks,
      },
    };
  } catch (err) {
    console.error("Error fetching pinned links:", err);
    return {
      props: {
        session: sessionProp(session),
        links: [],
        error: "load-failed",
      },
    };
  }
};
