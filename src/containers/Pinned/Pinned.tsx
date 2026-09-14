import Head from "next/head";
import { Box, Flex, Text, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useRouter } from "next/router";
import { LinkCard } from "@/components/LinkCard/LinkCard";
import EditLinkModal from "@/components/Modal/EditLinkModal";
import ConfirmDeleteModal from "@/components/Modal/ConfirmDeleteModal";
import DashboardLayout from "@/layouts/DashboardLayout";
import { usePinLink } from "@/hooks/usePinLink";
import { useDeleteLink } from "@/hooks/useDeleteLink";
import { SerializedLink } from "@/types/types";
import { T } from "@/styles/tokens";

interface PinnedProps {
  links: SerializedLink[];
  error?: string;
}

function Pinned({ links, error }: PinnedProps) {
  const [editingLink, setEditingLink] = useState<SerializedLink | null>(null);
  const [deletingLinkId, setDeletingLinkId] = useState<string | null>(null);
  const router = useRouter();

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

  if (error) {
    return (
      <>
        <Head>
          <title>Pocket Links | Pinned</title>
        </Head>
        <VStack spacing={4} py={8} px={4}>
          <Text color="red.500" fontSize="sm">{error}</Text>
          <Text
            as="button"
            onClick={() => router.reload()}
            color={T.muted}
            fontSize="sm"
            _hover={{ color: T.text }}
          >
            Try again
          </Text>
        </VStack>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Pocket Links | Pinned</title>
        <meta name="description" content="Your pinned links" />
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
        <Flex align="center" gap={2}>
          <Text fontSize="lg" fontWeight="700" color={T.text}>
            Pinned
          </Text>
          <Text fontSize="sm" color={T.muted}>
            {links.length} {links.length === 1 ? "link" : "links"}
          </Text>
        </Flex>
      </Flex>

      {links.length === 0 ? (
        <VStack spacing={2} py={16} px={4}>
          <Text fontSize="sm" color={T.muted}>
            No pinned links yet.
          </Text>
          <Text fontSize="xs" color={T.muted} opacity={0.7}>
            Pin links from All Links to see them here.
          </Text>
        </VStack>
      ) : (
        <Box>
          {links.map((link: SerializedLink) => (
            <LinkCard
              key={link.id}
              title={link.title || ""}
              description={link.description || ""}
              category={link.category?.name || "Uncategorized"}
              linkUrl={link.url}
              isPinned={true}
              createdAt={link.createdAt}
              onEdit={() => setEditingLink(link)}
              onPin={() => togglePin(link.id, true)}
              onDelete={() => handleDelete(link.id)}
              onCategoryClick={link.category?.name ? () => router.push(`/category/${encodeURIComponent(link.category!.name)}`) : undefined}
            />
          ))}
        </Box>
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

Pinned.Layout = DashboardLayout;

export default Pinned;
