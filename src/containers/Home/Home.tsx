import Head from "next/head";
import { Grid, Text, Button, HStack, VStack, useToast } from "@chakra-ui/react";
import { useState } from "react";
import { useRouter } from "next/router";
import prisma from "@/lib/prisma";
import { HomeProps, LinkWithCategory, SerializedLink } from "@/types/types";
import { getServerSession } from "next-auth/next";
import { GetServerSideProps } from "next";
import { Session } from "next-auth";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { LinkCard } from "@/components/LinkCard/LinkCard";
import EditLinkModal from "@/components/Modal/EditLinkModal";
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

    const where = {
      user: {
        email: session.user.email,
      },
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
  const router = useRouter();
  const toast = useToast();

  const refetch = () => router.replace(router.asPath);

  const { togglePin } = usePinLink({ onSuccess: refetch });
  const { deleteLink } = useDeleteLink({ onSuccess: refetch });

  const handlePageChange = async (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;

    setLoading(true);

    try {
      await router.push(`/?page=${page}`);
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
    if (typeof window !== "undefined" && window.confirm("Delete this link? This cannot be undone.")) {
      deleteLink(linkId);
    }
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

      <div>
        <HStack justify="space-between" align="center" mb={4}>
          <Text as="h1" fontWeight="bold" fontSize="3xl">
            Your Links
          </Text>
          <Text color="gray.500" fontSize="sm">
            {pagination.totalCount} total links
          </Text>
        </HStack>

        {links.length === 0 ? (
          <VStack spacing={4} py={12}>
            <Text fontSize="lg" color="gray.500">
              No links found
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
              mt={4}
              justifyItems="center"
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
                  onEdit={() => handleEdit(link)}
                  onPin={() => handlePin(link.id, link.pinned ?? false)}
                  onDelete={() => handleDelete(link.id)}
                />
              ))}
            </Grid>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <HStack justify="space-between" align="center" pt={6}>
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrevPage || loading}
                  isLoading={loading}
                >
                  Previous
                </Button>

                <HStack spacing={2}>
                  <Text fontSize="sm" color="gray.600">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </Text>
                </HStack>

                <Button
                  variant="outline"
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNextPage || loading}
                  isLoading={loading}
                >
                  Next
                </Button>
              </HStack>
            )}
          </>
        )}
      </div>

      <EditLinkModal
        link={editingLink}
        isOpen={!!editingLink}
        onClose={() => setEditingLink(null)}
        onSuccess={refetch}
      />
    </>
  );
}

Home.Layout = DashboardLayout;

export default Home;
