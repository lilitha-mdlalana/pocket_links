import { GetServerSideProps } from "next";
import Head from "next/head";
import { useState } from "react";
import { useRouter } from "next/router";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Button,
  HStack,
  Text,
  VStack,
  Grid,
} from "@chakra-ui/react";
import { BiChevronRight } from "react-icons/bi";
import Link from "next/link";
import { getSession } from "next-auth/react";
import prisma from "@/lib/prisma";
import { LinkCard } from "@/components/LinkCard/LinkCard";
import EditLinkModal from "@/components/Modal/EditLinkModal";
import { usePinLink } from "@/hooks/usePinLink";
import { useDeleteLink } from "@/hooks/useDeleteLink";
import { LinkWithCategory, SerializedLink } from "@/types/types";
import DashboardLayout from "@/layouts/DashboardLayout";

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

function CategoryPage({
  links,
  category,
  pagination,
  error,
}: CategoryPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [editingLink, setEditingLink] = useState<SerializedLink | null>(null);

  const refetch = () => router.replace(router.asPath);
  const { togglePin } = usePinLink({ onSuccess: refetch });
  const { deleteLink } = useDeleteLink({ onSuccess: refetch });

  const handleDelete = (linkId: string) => {
    if (typeof window !== "undefined" && window.confirm("Delete this link? This cannot be undone.")) {
      deleteLink(linkId);
    }
  };

  const handlePageChange = async (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;

    setLoading(true);
    try {
      await router.push(
        `/category/?page=${page}`,
      );
    } catch (err) {
      console.error("Navigation error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <VStack spacing={4} py={8}>
        <Text color="red.500" fontSize="lg">
          {error}
        </Text>
        <Button as={Link} href="/" colorScheme="blue">
          Go Home
        </Button>
      </VStack>
    );
  }

  return (
    <>
      <Head>
        <title>Pocket Links | {category.name}</title>
        <meta
          name="description"
          content={`Links in ${category.name} tag`}
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Breadcrumb
        spacing="8px"
        separator={<BiChevronRight color="gray.500" />}
        mb={6}
      >
        <BreadcrumbItem>
          <Link href="/" passHref>
            <BreadcrumbLink>Home</BreadcrumbLink>
          </Link>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink>{category.name}</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>

      <HStack justify="space-between" align="center" mb={4}>
        <Text as="h1" fontWeight="bold" fontSize="3xl">
          {category.name}
        </Text>
        <Text color="gray.500" fontSize="sm">
          {pagination.totalCount} links
        </Text>
      </HStack>

      {links.length === 0 ? (
        <VStack spacing={6} py={12} textAlign="center">
          <Text fontSize="xl" color="gray.500">
            No links in this tag yet
          </Text>
          <Text color="gray.400">
            Start building your {category.name} collection!
          </Text>
        </VStack>
      ) : (
        <>
          <Grid
            templateColumns={{
              base: "repeat(1, 1fr)",
              md: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
              xl: "repeat(4, 1fr)",
            }}
            gap={6}
            mb={8}
            justifyItems="center"
          >
            {links.map((link: SerializedLink) => (
              <LinkCard
                key={link.id}
                title={link.title || "Untitled"}
                description={link.description || "No description"}
                category={link.category?.name || "Uncategorized"}
                linkUrl={link.url}
                isPinned={link.pinned ?? false}
                createdAt={link.createdAt}
                onEdit={() => setEditingLink(link)}
                onPin={() => togglePin(link.id, link.pinned ?? false)}
                onDelete={() => handleDelete(link.id)}
              />
            ))}
          </Grid>

          {pagination.totalPages > 1 && (
            <HStack justify="space-between" align="center" pt={6}>
              <Button
                variant="outline"
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                isDisabled={!pagination.hasPrevPage || loading}
                isLoading={loading}
              >
                Previous
              </Button>
              <Text fontSize="sm" color="gray.600">
                Page {pagination.currentPage} of {pagination.totalPages}
              </Text>
              <Button
                variant="outline"
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                isDisabled={!pagination.hasNextPage || loading}
                isLoading={loading}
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
    </>
  );
}

CategoryPage.Layout = DashboardLayout;

export default CategoryPage;

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getSession(context);

  if (!session || !session.user?.email) {
    return {
      redirect: {
        destination: "/landing",
        permanent: false,
      },
    };
  }

  const name = context.params?.name as string;
  const page = parseInt((context.query.page as string) || "1", 10);
  const pageSize = 12;

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) return { notFound: true };

    const category = await prisma.category.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        userId: user.id,
      },
    });

    if (!category) return { notFound: true };

    const totalCount = await prisma.link.count({
      where: { categoryId: category.id },
    });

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
        pagination: {
          currentPage: 1,
          totalPages: 1,
          totalCount: 0,
          hasPrevPage: false,
          hasNextPage: false,
        },
        error: "Something went wrong while loading this category.",
      },
    };
  }
};
