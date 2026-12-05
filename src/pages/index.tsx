import Head from "next/head";
import { Button } from "@chakra-ui/react";
import { FiBookmark, FiPlus, FiSearch } from "react-icons/fi";
import NextLink from "next/link";
import { useRouter } from "next/router";
import { GetServerSideProps } from "next";
import { getServerSession } from "next-auth/next";
import prisma from "@/lib/prisma";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { HomeProps, LinkWithCategory } from "@/types/types";
import { T } from "@/styles/tokens";
import { focusRing } from "@/styles/interaction";
import DashboardLayout from "@/layouts/DashboardLayout";
import EmptyState from "@/components/EmptyState/EmptyState";
import ErrorState from "@/components/EmptyState/ErrorState";
import LinkList from "@/components/LinkList/LinkList";
import PageHeader from "@/components/LinkList/PageHeader";
import SortMenu from "@/components/LinkList/SortMenu";
import ViewToggle from "@/components/LinkList/ViewToggle";
import { useViewMode } from "@/hooks/useViewMode";
import { openCreateLink } from "@/utils/uiEvents";
import { SORTS, parsePage, parseSort } from "@/utils/linkSort";
import { sessionProp } from "@/utils/session";
import { getCategoryOrder } from "@/utils/categoryOrder";

const LINKS_PER_PAGE = 12;

interface PaginationInfo {
  currentPage: number;
  totalCount: number;
  totalPages: number;
}

interface HomePageProps extends HomeProps {
  pagination: PaginationInfo;
  categoryOrder?: string[];
  error?: string;
}

const emptyPagination: PaginationInfo = { currentPage: 1, totalCount: 0, totalPages: 0 };

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session?.user?.email) {
    return { redirect: { destination: "/landing", permanent: false } };
  }

  try {
    const page = parsePage(context.query.page);
    const sort = parseSort(context.query.sort);
    const q = (context.query.q as string)?.trim() || "";

    const where = {
      user: { email: session.user.email },
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" as const } },
              { url: { contains: q, mode: "insensitive" as const } },
              { description: { contains: q, mode: "insensitive" as const } },
              { category: { name: { contains: q, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    };

    const [totalCount, links, categoryOrder] = await Promise.all([
      prisma.link.count({ where }),
      prisma.link.findMany({
        where,
        include: { category: true },
        orderBy: SORTS[sort].orderBy,
        skip: (page - 1) * LINKS_PER_PAGE,
        take: LINKS_PER_PAGE,
      }),
      getCategoryOrder(session.user.email),
    ]);

    return {
      props: {
        session: sessionProp(session),
        categoryOrder,
        links: links.map((link: LinkWithCategory) => ({ ...link, createdAt: link.createdAt.toISOString() })),
        pagination: { currentPage: page, totalCount, totalPages: Math.ceil(totalCount / LINKS_PER_PAGE) },
      },
    };
  } catch (error) {
    console.error("Error fetching links:", error);
    return { props: { session: sessionProp(session), links: [], pagination: emptyPagination, error: "load-failed" } };
  }
};

const outlineButton = {
  size: "sm",
  variant: "ghost",
  color: T.text,
  border: "1px solid",
  borderColor: T.controlBorder,
  borderRadius: "6px",
  _hover: { bg: T.surfaceHover },
  _focusVisible: focusRing,
} as const;

function Home({ links, pagination, error, categoryOrder }: HomePageProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = useViewMode();
  const q = typeof router.query.q === "string" ? router.query.q : "";

  const goToPage = (page: number) => router.push({ pathname: "/", query: { ...router.query, page } });

  const head = (
    <Head>
      <title>{q ? `“${q}” · Pocket Links` : "All Links · Pocket Links"}</title>
    </Head>
  );

  if (error) {
    return (
      <>
        {head}
        <PageHeader title="All Links" />
        <ErrorState title="Couldn't load your links" />
      </>
    );
  }

  const { totalCount } = pagination;

  return (
    <>
      {head}

      <PageHeader
        title={q ? `Results for “${q}”` : "All Links"}
        count={q ? `${totalCount} found` : `${totalCount} saved`}
      >
        {q && (
          <Button {...outlineButton} size="xs" mr={2} onClick={() => router.push("/")}>
            Clear search
          </Button>
        )}
        {links.length > 0 && <SortMenu />}
        {links.length > 0 && <ViewToggle mode={viewMode} onChange={setViewMode} />}
      </PageHeader>

      {links.length === 0 ? (
        q ? (
          <EmptyState
            icon={FiSearch}
            title={`Nothing matches “${q}”`}
            actions={
              <Button {...outlineButton} onClick={() => router.push("/")}>
                Clear search
              </Button>
            }
          >
            Search looks at titles, URLs, descriptions and category names. Try a shorter or different word.
          </EmptyState>
        ) : totalCount > 0 ? (
          <EmptyState
            icon={FiBookmark}
            title="There's nothing on this page"
            actions={
              <Button {...outlineButton} onClick={() => goToPage(1)}>
                Go to page 1
              </Button>
            }
          >
            You have {totalCount} saved {totalCount === 1 ? "link" : "links"}, but this page number is past the end.
          </EmptyState>
        ) : (
          <EmptyState
            icon={FiBookmark}
            accent
            title="Save your first link"
            actions={
              <>
                <Button
                  size="sm"
                  bg={T.accent}
                  color={T.onAccent}
                  fontWeight="700"
                  borderRadius="6px"
                  leftIcon={<FiPlus strokeWidth={3} />}
                  _hover={{ bg: T.accentHover }}
                  _focusVisible={focusRing}
                  onClick={openCreateLink}
                >
                  Add a link
                </Button>
                <Button
                  as={NextLink}
                  href="/profile#extension"
                  size="sm"
                  variant="ghost"
                  color={T.muted}
                  borderRadius="6px"
                  _hover={{ color: T.text, bg: T.surfaceHover }}
                  _focusVisible={focusRing}
                >
                  Or save from any tab with the extension
                </Button>
              </>
            }
          >
            Links you save appear here, newest first. Sort them into categories, search them, and pin the ones you open
            most.
          </EmptyState>
        )
      ) : (
        <LinkList links={links} viewMode={viewMode} categoryOrder={categoryOrder} pagination={pagination} onPageChange={goToPage} />
      )}
    </>
  );
}

Home.Layout = DashboardLayout;

export default Home;
