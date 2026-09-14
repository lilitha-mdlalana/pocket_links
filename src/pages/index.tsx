import Head from "next/head";
import { Box, Flex, Grid, Text, Button, HStack, VStack, IconButton, useToast } from "@chakra-ui/react";
import { MdViewList, MdGridView } from "react-icons/md";
import { useState } from "react";
import { useRouter } from "next/router";
import prisma from "@/lib/prisma";
import { HomeProps, LinkWithCategory, SerializedLink } from "@/types/types";
import { getServerSession } from "next-auth/next";
import { GetServerSideProps } from "next";
import { Session } from "next-auth";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { T } from "@/styles/tokens";
import { LinkCard } from "@/components/LinkCard/LinkCard";
import EditLinkModal from "@/components/Modal/EditLinkModal";
import ConfirmDeleteModal from "@/components/Modal/ConfirmDeleteModal";
import DashboardLayout from "@/layouts/DashboardLayout";
import { usePinLink } from "@/hooks/usePinLink";
import { useDeleteLink } from "@/hooks/useDeleteLink";

const LINKS_PER_PAGE = 12;

interface PaginationInfo {
  currentPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  nextCursor: string | null;
  totalCount: number;
  totalPages: number;
}

interface HomePageProps extends HomeProps {
  pagination: PaginationInfo;
  error?: string;
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  try {
    const session: Session | null = await getServerSession(
      context.req,
      context.res,
      authOptions,
    );

    // Authentication is now handled by middleware
    if (!session?.user?.email) {
      return {
        props: {
          links: [],
          pagination: {
            currentPage: 1,
            hasNextPage: false,
            hasPrevPage: false,
            nextCursor: null,
            totalCount: 0,
            totalPages: 0,
          },
          error: "Not authenticated",
        },
      };
    }

    const page = parseInt(context.query.page as string) || 1;
    const skip = (page - 1) * LINKS_PER_PAGE;
    const q = (context.query.q as string)?.trim() || "";

    const where = {
      user: {
        email: session.user.email,
      },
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

    // Get total count for pagination info
    const totalCount = await prisma.link.count({ where });

    // Get links with pagination
    const links = await prisma.link.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: LINKS_PER_PAGE,
    });

    const serializedLinks = links.map((link: LinkWithCategory) => ({
      ...link,
      createdAt: link.createdAt.toISOString(),
    }));

    const totalPages = Math.ceil(totalCount / LINKS_PER_PAGE);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return {
      props: {
        links: serializedLinks,
        pagination: {
          currentPage: page,
          hasNextPage,
          hasPrevPage,
          nextCursor: hasNextPage ? links[links.length - 1]?.id || null : null,
          totalCount,
          totalPages,
        },
      },
    };
  } catch (error) {
    console.error("Error fetching links:", error);
    return {
      props: {
        links: [],
        pagination: {
          currentPage: 1,
          hasNextPage: false,
          hasPrevPage: false,
          nextCursor: null,
          totalCount: 0,
          totalPages: 0,
        },
        error: "Failed to load links",
      },
    };
  }
};

function Home({ links, pagination, error }: HomePageProps) {
  const [loading, setLoading] = useState(false);
  const [editingLink, setEditingLink] = useState<SerializedLink | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const router = useRouter();
  const toast = useToast();

  const refetch = () => router.replace(router.asPath);

  const [deletingLinkId, setDeletingLinkId] = useState<string | null>(null);

  const { togglePin } = usePinLink({ onSuccess: refetch });
  const { deleteLink, isDeleting } = useDeleteLink({
    onSuccess: () => {
      setDeletingLinkId(null);
      refetch();
    },
  });

  const handlePageChange = async (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;

    setLoading(true);

    try {
      await router.push({ pathname: "/", query: { ...router.query, page } });
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Failed to load page",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (link: SerializedLink) => {
    setEditingLink(link);
  };

  const handlePin = (linkId: string, currentPinned: boolean) => {
    togglePin(linkId, currentPinned);
  };

  const handleDelete = (linkId: string) => {
    setDeletingLinkId(linkId);
  };

  if (error) {
    return (
      <>
        <Head>
          <title>Pocket Links | Home</title>
          <meta name="description" content="PocketLinks" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <VStack spacing={4} py={8}>
          <Text color="red.500" fontSize="lg">
            {error}
          </Text>
          <Button onClick={() => router.reload()}>Try Again</Button>
        </VStack>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Pocket Links | Home</title>
        <meta name="description" content="PocketLinks" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Page header */}
      <Flex
        align="center"
        justify="space-between"
        px={4}
        py={4}
        borderBottom="1px solid"
        borderColor={T.border}
      >
        <HStack spacing={2}>
          <Text fontSize="lg" fontWeight="700" color={T.text}>
            {router.query.q ? `Results for "${router.query.q}"` : "All Links"}
          </Text>
          <Text fontSize="sm" color={T.muted}>
            {pagination.totalCount} {router.query.q ? "found" : "saved"}
          </Text>
        </HStack>
        <HStack spacing={1}>
          <Text fontSize="xs" color={T.muted} mr={2}>recently added</Text>
          <IconButton
            aria-label="List view"
            icon={<MdViewList />}
            size="xs"
            variant="ghost"
            color={viewMode === "list" ? T.text : T.muted}
            bg={viewMode === "list" ? T.border : "transparent"}
            borderRadius="5px"
            _hover={{ color: T.text, bg: T.border }}
            onClick={() => setViewMode("list")}
          />
          <IconButton
            aria-label="Grid view"
            icon={<MdGridView />}
            size="xs"
            variant="ghost"
            color={viewMode === "grid" ? T.text : T.muted}
            bg={viewMode === "grid" ? T.border : "transparent"}
            borderRadius="5px"
            _hover={{ color: T.text, bg: T.border }}
            onClick={() => setViewMode("grid")}
          />
        </HStack>
      </Flex>

      {links.length === 0 ? (
        <VStack spacing={2} py={16} px={4}>
          <Text fontSize="sm" color={T.muted}>No links yet.</Text>
          <Text fontSize="xs" color={T.muted} opacity={0.7}>
            Click &ldquo;+ Add link&rdquo; to save your first one.
          </Text>
        </VStack>
      ) : (
        <>
          {viewMode === "list" ? (
            <Box>
              {links.map((link: SerializedLink) => (
                <LinkCard
                  key={link.id}
                  title={link.title || ""}
                  description={link.description || ""}
                  category={link.category?.name || "Uncategorized"}
                  linkUrl={link.url}
                  isPinned={link.pinned ?? false}
                  createdAt={link.createdAt}
                  variant="row"
                  onEdit={() => handleEdit(link)}
                  onPin={() => handlePin(link.id, link.pinned ?? false)}
                  onDelete={() => handleDelete(link.id)}
                  onCategoryClick={link.category?.name ? () => router.push(`/category/${encodeURIComponent(link.category!.name)}`) : undefined}
                />
              ))}
            </Box>
          ) : (
            <Grid
              templateColumns={{
                base: "repeat(1, 1fr)",
                md: "repeat(2, 1fr)",
                lg: "repeat(3, 1fr)",
                xl: "repeat(4, 1fr)",
              }}
              gap={3}
              p={4}
            >
              {links.map((link: SerializedLink) => (
                <LinkCard
                  key={link.id}
                  title={link.title || ""}
                  description={link.description || ""}
                  category={link.category?.name || "Uncategorized"}
                  linkUrl={link.url}
                  isPinned={link.pinned ?? false}
                  createdAt={link.createdAt}
                  variant="grid"
                  onEdit={() => handleEdit(link)}
                  onPin={() => handlePin(link.id, link.pinned ?? false)}
                  onDelete={() => handleDelete(link.id)}
                  onCategoryClick={link.category?.name ? () => router.push(`/category/${encodeURIComponent(link.category!.name)}`) : undefined}
                />
              ))}
            </Grid>
          )}

          {pagination.totalPages > 1 && (
            <HStack justify="space-between" align="center" px={4} py={4} borderTop="1px solid" borderTopColor={T.border}>
              <Button
                variant="ghost"
                size="sm"
                color={T.muted}
                border="1px solid"
                borderColor={T.border}
                borderRadius="6px"
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={!pagination.hasPrevPage || loading}
                isLoading={loading}
                _hover={{ color: T.text, bg: T.surface }}
              >
                Previous
              </Button>
              <Text fontSize="xs" color={T.muted} fontFamily="monospace">
                {pagination.currentPage} / {pagination.totalPages}
              </Text>
              <Button
                variant="ghost"
                size="sm"
                color={T.muted}
                border="1px solid"
                borderColor={T.border}
                borderRadius="6px"
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={!pagination.hasNextPage || loading}
                isLoading={loading}
                _hover={{ color: T.text, bg: T.surface }}
              >
                Next
              </Button>
            </HStack>
          )}
        </>
      )}

      <EditLinkModal
        link={editingLink}
        isOpen={!!editingLink}
        onClose={() => setEditingLink(null)}
        onSuccess={refetch}
      />

      <ConfirmDeleteModal
        isOpen={!!deletingLinkId}
        onClose={() => setDeletingLinkId(null)}
        onConfirm={() => deletingLinkId && deleteLink(deletingLinkId)}
        isLoading={isDeleting}
      />
    </>
  );
}

Home.Layout = DashboardLayout;

export default Home;
