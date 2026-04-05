import Head from "next/head";
import { Grid, Text, HStack, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useRouter } from "next/router";
import { LinkCard } from "@/components/LinkCard/LinkCard";
import EditLinkModal from "@/components/Modal/EditLinkModal";
import DashboardLayout from "@/layouts/DashboardLayout";
import { usePinLink } from "@/hooks/usePinLink";
import { useDeleteLink } from "@/hooks/useDeleteLink";
import { SerializedLink } from "@/types/types";

interface PinnedProps {
  links: SerializedLink[];
  error?: string;
}

function Pinned({ links, error }: PinnedProps) {
  const [editingLink, setEditingLink] = useState<SerializedLink | null>(null);
  const router = useRouter();

  const refetch = () => router.replace(router.asPath);
  const { togglePin } = usePinLink({ onSuccess: refetch });
  const { deleteLink } = useDeleteLink({ onSuccess: refetch });

  const handleDelete = (linkId: string) => {
    if (typeof window !== "undefined" && window.confirm("Delete this link? This cannot be undone.")) {
      deleteLink(linkId);
    }
  };

  if (error) {
    return (
      <>
        <Head>
          <title>Pocket Links | Pinned</title>
          <meta name="description" content="Your pinned links" />
        </Head>
        <VStack spacing={4} py={8}>
          <Text color="red.500" fontSize="lg">
            {error}
          </Text>
          <Text as="button" onClick={() => router.reload()} color="blue.500">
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

      <div>
        <HStack justify="space-between" align="center" mb={4}>
          <Text as="h1" fontWeight="bold" fontSize="3xl">
            Pinned Links
          </Text>
          <Text color="gray.500" fontSize="sm">
            {links.length} pinned {links.length === 1 ? "link" : "links"}
          </Text>
        </HStack>

        {links.length === 0 ? (
          <VStack spacing={4} py={12}>
            <Text fontSize="lg" color="gray.500">
              No pinned links yet. Pin links from Your Links or a tag to see them here.
            </Text>
          </VStack>
        ) : (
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
                isPinned={true}
                createdAt={link.createdAt}
                onEdit={() => setEditingLink(link)}
                onPin={() => togglePin(link.id, true)}
                onDelete={() => handleDelete(link.id)}
              />
            ))}
          </Grid>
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

Pinned.Layout = DashboardLayout;

export default Pinned;
