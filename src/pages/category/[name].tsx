import { GetServerSideProps } from "next";
import Head from "next/head";
import { useState } from "react";
import { useRouter } from "next/router";
import {
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  IconButton,
  Text,
  VStack,
} from "@chakra-ui/react";
import { MdViewList, MdGridView } from "react-icons/md";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import prisma from "@/lib/prisma";
import { LinkCard } from "@/components/LinkCard/LinkCard";
import EditLinkModal from "@/components/Modal/EditLinkModal";
import ConfirmDeleteModal from "@/components/Modal/ConfirmDeleteModal";
import { usePinLink } from "@/hooks/usePinLink";
import { useDeleteLink } from "@/hooks/useDeleteLink";
import { LinkWithCategory, SerializedLink } from "@/types/types";
import DashboardLayout from "@/layouts/DashboardLayout";
import { T } from "@/styles/tokens";

interface CategoryPageProps {
  links: SerializedLink[];
  category: { id: string; name: string };
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
  };
  error?: string;
}

function CategoryPage({ links, category, pagination, error }: CategoryPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [editingLink, setEditingLink] = useState<SerializedLink | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [deletingLinkId, setDeletingLinkId] = useState<string | null>(null);

  const refetch = () => router.replace(router.asPath);
  const { togglePin } = usePinLink({ onSuccess: refetch });
  const { deleteLink, isDeleting } = useDeleteLink({
    onSuccess: () => {
      setDeletingLinkId(null);
      refetch();
    },
  });

  const handleDelete = (linkId: string) => {
    setDeletingLinkId(linkId);
  };

  const handlePageChange = async (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;
    setLoading(true);
    try {
      await router.push(`/category/${encodeURIComponent(category.name)}?page=${page}`);
    } catch (err) {
      console.error("Navigation error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <VStack spacing={4} py={8} px={4}>
        <Text color="#ef4444" fontSize="sm">{error}</Text>
        <Button
          size="sm"
          variant="ghost"
          color={T.muted}
          border="1px solid"
          borderColor={T.border}
          onClick={() => router.push("/")}
        >
          Go Home
        </Button>
      </VStack>
    );
  }

  return (
    <>
      <Head>
        <title>Pocket Links | {category.name}</title>
        <meta name="description" content={`Links in ${category.name} tag`} />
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
            {category.name}
          </Text>
          <Text fontSize="sm" color={T.muted}>
            {pagination.totalCount} {pagination.totalCount === 1 ? "link" : "links"}
          </Text>
        </HStack>
        <HStack spacing={1}>
          <IconButton
            aria-label="List view"
            icon={<MdViewList />}
            size="xs"
            variant="ghost"
            color={viewMode === "list" ? "#f0f0f0" : T.muted}
            bg={viewMode === "list" ? "#1f1f1f" : "transparent"}
            borderRadius="5px"
            _hover={{ color: "#f0f0f0", bg: "#1f1f1f" }}
            onClick={() => setViewMode("list")}
          />
          <IconButton
            aria-label="Grid view"
            icon={<MdGridView />}
            size="xs"
            variant="ghost"
            color={viewMode === "grid" ? "#f0f0f0" : T.muted}
            bg={viewMode === "grid" ? "#1f1f1f" : "transparent"}
            borderRadius="5px"
            _hover={{ color: "#f0f0f0", bg: "#1f1f1f" }}
            onClick={() => setViewMode("grid")}
          />
        </HStack>
      </Flex>

      {links.length === 0 ? (
        <VStack spacing={2} py={16} px={4}>
          <Text fontSize="sm" color={T.muted}>No links in this tag yet.</Text>
          <Text fontSize="xs" color={T.muted} opacity={0.7}>
            Assign links to &ldquo;{category.name}&rdquo; when adding or editing them.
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
                  onEdit={() => setEditingLink(link)}
                  onPin={() => togglePin(link.id, link.pinned ?? false)}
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
                  onEdit={() => setEditingLink(link)}
                  onPin={() => togglePin(link.id, link.pinned ?? false)}
                  onDelete={() => handleDelete(link.id)}
                  onCategoryClick={link.category?.name ? () => router.push(`/category/${encodeURIComponent(link.category!.name)}`) : undefined}
                />
              ))}
            </Grid>
          )}

          {pagination.totalPages > 1 && (
            <HStack
              justify="space-between"
              align="center"
              px={4}
              py={4}
              borderTop="1px solid"
              borderColor={T.border}
            >
              <Button
                variant="ghost"
                size="sm"
                color={T.muted}
                border="1px solid"
                borderColor={T.border}
                borderRadius="6px"
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                isDisabled={!pagination.hasPrevPage || loading}
                isLoading={loading}
                _hover={{ color: T.text, bg: "#141414" }}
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
                isDisabled={!pagination.hasNextPage || loading}
                isLoading={loading}
                _hover={{ color: T.text, bg: "#141414" }}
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

CategoryPage.Layout = DashboardLayout;

export default CategoryPage;

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions);

  if (!session || !session.user?.email) {
    return { redirect: { destination: "/landing", permanent: false } };
  }

  const name = context.params?.name as string;
  const page = parseInt((context.query.page as string) || "1", 10);
  const pageSize = 12;

  try {
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return { notFound: true };

    const category = await prisma.category.findFirst({
      where: { name: { equals: name, mode: "insensitive" }, userId: user.id },
    });
    if (!category) return { notFound: true };

    const totalCount = await prisma.link.count({ where: { categoryId: category.id } });

    const links = await prisma.link.findMany({
      where: { categoryId: category.id },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { category: true },
    });

    const serializedLinks = links.map((link: LinkWithCategory) => ({
      ...link,
      createdAt: link.createdAt.toISOString(),
    }));

    return {
      props: {
        links: serializedLinks,
        category: { id: category.id, name: category.name },
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          hasPrevPage: page > 1,
          hasNextPage: page < Math.ceil(totalCount / pageSize),
        },
      },
    };
  } catch (err) {
    console.error("Error in getServerSideProps:", err);
    return {
      props: {
        links: [],
        category: { id: "", name },
        pagination: { currentPage: 1, totalPages: 1, totalCount: 0, hasPrevPage: false, hasNextPage: false },
        error: "Something went wrong loading this category.",
      },
    };
  }
};
