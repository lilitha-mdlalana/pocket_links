import { GetServerSideProps } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { MdFolderOpen } from "react-icons/md";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import prisma from "@/lib/prisma";
import { LinkWithCategory, SerializedLink } from "@/types/types";
import DashboardLayout from "@/layouts/DashboardLayout";
import EmptyState from "@/components/EmptyState/EmptyState";
import ErrorState from "@/components/EmptyState/ErrorState";
import LinkList from "@/components/LinkList/LinkList";
import PageHeader from "@/components/LinkList/PageHeader";
import SortMenu from "@/components/LinkList/SortMenu";
import ViewToggle from "@/components/LinkList/ViewToggle";
import { useViewMode } from "@/hooks/useViewMode";
import { SORTS, parsePage, parseSort } from "@/utils/linkSort";
import { sessionProp } from "@/utils/session";
import { getCategoryOrder } from "@/utils/categoryOrder";
import { categoryTint } from "@/styles/tokens";

const PAGE_SIZE = 12;

interface CategoryPageProps {
  links: SerializedLink[];
  category: { id: string; name: string };
  pagination: { currentPage: number; totalPages: number; totalCount: number };
  categoryOrder?: string[];
  error?: string;
}

function CategoryPage({ links, category, pagination, categoryOrder, error }: CategoryPageProps) {
  const tint = categoryTint(category.id || category.name, categoryOrder);
  const router = useRouter();
  const [viewMode, setViewMode] = useViewMode();

  const goToPage = (page: number) =>
    router.push({ pathname: router.pathname, query: { ...router.query, page } });

  const head = (
    <Head>
      <title>{`${category.name} · Pocket Links`}</title>
      <meta name="description" content={`Links in the ${category.name} category`} />
    </Head>
  );

  if (error) {
    return (
      <>
        {head}
        <PageHeader title={category.name} tint={tint} />
        <ErrorState title={`Couldn't load “${category.name}”`} />
      </>
    );
  }

  const { totalCount } = pagination;

  return (
    <>
      {head}
      <PageHeader title={category.name} tint={tint} count={`${totalCount} ${totalCount === 1 ? "link" : "links"}`}>
        {links.length > 0 && <SortMenu />}
        {links.length > 0 && <ViewToggle mode={viewMode} onChange={setViewMode} />}
      </PageHeader>

      {links.length === 0 ? (
        <EmptyState icon={MdFolderOpen} title={`Nothing in “${category.name}” yet`}>
          Choose this category when you add a link, or edit an existing link to move it here.
        </EmptyState>
      ) : (
        <LinkList links={links} viewMode={viewMode} categoryOrder={categoryOrder} hideCategory pagination={pagination} onPageChange={goToPage} />
      )}
    </>
  );
}

CategoryPage.Layout = DashboardLayout;

export default CategoryPage;

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions);

  if (!session || !session.user?.email) {
    return { redirect: { destination: "/landing", permanent: false } };
  }

  const name = context.params?.name as string;
  const page = parsePage(context.query.page);
  const sort = parseSort(context.query.sort);

  try {
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return { notFound: true };

    const category = await prisma.category.findFirst({
      where: { name: { equals: name, mode: "insensitive" }, userId: user.id },
    });
    if (!category) return { notFound: true };

    const where = { categoryId: category.id, userId: user.id };
    const [totalCount, links, categoryOrder] = await Promise.all([
      prisma.link.count({ where }),
      prisma.link.findMany({
        where,
        orderBy: SORTS[sort].orderBy,
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: { category: true },
      }),
      getCategoryOrder(session.user.email),
    ]);

    return {
      props: {
        session: sessionProp(session),
        categoryOrder,
        links: links.map((link: LinkWithCategory) => ({ ...link, createdAt: link.createdAt.toISOString() })),
        category: { id: category.id, name: category.name },
        pagination: { currentPage: page, totalPages: Math.ceil(totalCount / PAGE_SIZE), totalCount },
      },
    };
  } catch (err) {
    console.error("Error in getServerSideProps:", err);
    return {
      props: {
        session: sessionProp(session),
        links: [],
        category: { id: "", name },
        pagination: { currentPage: 1, totalPages: 1, totalCount: 0 },
        error: "load-failed",
      },
    };
  }
};
