import { Box, Grid, useToast } from "@chakra-ui/react";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { LinkCard } from "@/components/LinkCard/LinkCard";
import EditLinkModal from "@/components/Modal/EditLinkModal";
import ConfirmDeleteModal from "@/components/Modal/ConfirmDeleteModal";
import Pagination from "./Pagination";
import { SerializedLink } from "@/types/types";
import { emitCategoryChanged } from "@/utils/categoryEvents";
import type { ViewMode } from "@/hooks/useViewMode";
import { categoryTint } from "@/styles/tokens";

interface LinkListProps {
  links: SerializedLink[];
  viewMode: ViewMode;
  /** Hide category chips, e.g. on that category's own page. */
  hideCategory?: boolean;
  /** The user's category ids in creation order, for category colours. */
  categoryOrder?: string[];
  pagination?: { currentPage: number; totalPages: number };
  onPageChange?: (page: number) => Promise<unknown> | void;
}

const categoryHref = (name: string) => `/category/${encodeURIComponent(name)}`;

export default function LinkList({ links, viewMode, hideCategory, categoryOrder, pagination, onPageChange }: LinkListProps) {
  const router = useRouter();
  const toast = useToast();
  const refresh = useCallback(() => router.replace(router.asPath, undefined, { scroll: false }), [router]);

  const [editing, setEditing] = useState<SerializedLink | null>(null);
  const [deleting, setDeleting] = useState<SerializedLink | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pin state flips the moment you click; the server catches up behind it.
  const [pinOverride, setPinOverride] = useState<Record<string, boolean>>({});
  const [pinBusy, setPinBusy] = useState<Record<string, boolean>>({});
  useEffect(() => setPinOverride({}), [links]);

  const isPinned = (link: SerializedLink) => pinOverride[link.id] ?? link.pinned ?? false;

  const togglePin = async (link: SerializedLink) => {
    if (pinBusy[link.id]) return;
    const next = !isPinned(link);
    setPinOverride((o) => ({ ...o, [link.id]: next }));
    setPinBusy((b) => ({ ...b, [link.id]: true }));
    try {
      const res = await fetch(`/api/link/${link.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: next }),
      });
      if (!res.ok) throw new Error();
      refresh();
    } catch {
      setPinOverride((o) => ({ ...o, [link.id]: !next }));
      toast({
        title: next ? "Couldn't pin that link" : "Couldn't unpin that link",
        description: "Check your connection and try again.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setPinBusy((b) => ({ ...b, [link.id]: false }));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/link/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast({ title: "Link deleted", status: "success", duration: 2500 });
      setDeleting(null);
      emitCategoryChanged();
      refresh();
    } catch {
      toast({
        title: "Couldn't delete that link",
        description: "Check your connection and try again.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const card = (link: SerializedLink, variant: ViewMode) => (
    <LinkCard
      title={link.title || ""}
      description={link.description || ""}
      category={link.category?.name || ""}
      categoryHref={!hideCategory && link.category?.name ? categoryHref(link.category.name) : undefined}
      linkUrl={link.url}
      isPinned={isPinned(link)}
      isPinBusy={!!pinBusy[link.id]}
      tint={link.category?.id ? categoryTint(link.category.id, categoryOrder) : undefined}
      createdAt={link.createdAt}
      variant={variant === "grid" ? "grid" : "row"}
      onEdit={() => setEditing(link)}
      onPin={() => togglePin(link)}
      onDelete={() => setDeleting(link)}
    />
  );

  return (
    <>
      {viewMode === "list" ? (
        <Box as="ul" listStyleType="none" m={0} p={0}>
          {links.map((link) => (
            <Box as="li" key={link.id}>
              {card(link, "list")}
            </Box>
          ))}
        </Box>
      ) : (
        <Grid
          as="ul"
          listStyleType="none"
          m={0}
          templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)", xl: "repeat(4, 1fr)" }}
          gap={3}
          p={4}
        >
          {links.map((link) => (
            <Box as="li" key={link.id}>
              {card(link, "grid")}
            </Box>
          ))}
        </Grid>
      )}

      {pagination && onPageChange && (
        <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} onChange={onPageChange} />
      )}

      <EditLinkModal link={editing} isOpen={!!editing} onClose={() => setEditing(null)} onSuccess={refresh} />

      <ConfirmDeleteModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={`Delete “${deleting?.title || deleting?.url || "this link"}”?`}
        description="It will be removed from Pocket Links. This can't be undone."
      />
    </>
  );
}
