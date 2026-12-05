import Head from "next/head";
import {
  VStack,
  HStack,
  Text,
  Button,
  Input,
  FormControl,
  FormErrorMessage,
  Box,
  Flex,
  IconButton,
  useDisclosure,
} from "@chakra-ui/react";
import { MdDelete, MdAdd, MdContentCopy, MdCheck, MdEdit } from "react-icons/md";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useRef, useState, useEffect, useCallback } from "react";
import { useCategories } from "@/hooks/useCategories";
import DashboardLayout from "@/layouts/DashboardLayout";
import { T, categoryTint } from "@/styles/tokens";
import NextLink from "next/link";
import { EXTENSION_INSTALL_URL } from "@/utils/extension";
import { coarseTarget, focusRing, revealStyles } from "@/styles/interaction";
import ConfirmDeleteModal from "@/components/Modal/ConfirmDeleteModal";
import PageHeader from "@/components/LinkList/PageHeader";
import { formatDate } from "@/utils/linkHelpers";

function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { categories, isLoading, createCategory, renameCategory, deleteCategory } = useCategories();
  const categoryOrder = categories.map((c) => c.id).sort();
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null);
  const [renameBusy, setRenameBusy] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(false);

  const saveRename = async () => {
    if (!renaming) return;
    const original = categories.find((c) => c.id === renaming.id)?.name;
    if (!renaming.name.trim() || renaming.name.trim() === original) {
      setRenaming(null);
      return;
    }
    setRenameBusy(true);
    const ok = await renameCategory(renaming.id, renaming.name);
    setRenameBusy(false);
    if (ok) setRenaming(null);
  };

  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: string; name: string; links: number } | null>(null);

  const { isOpen, onOpen, onClose } = useDisclosure();

  // Extension API token
  const [tokenStatus, setTokenStatus] = useState<{ hasToken: boolean; createdAt: string | null } | null>(null);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [tokenBusy, setTokenBusy] = useState(false);
  const [tokenCopied, setTokenCopied] = useState(false);

  // null = not loaded yet; "error" = the status request failed.
  const [tokenStatusError, setTokenStatusError] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [tokenConfirm, setTokenConfirm] = useState<"regenerate" | "revoke" | null>(null);
  const tokenTextRef = useRef<HTMLParagraphElement>(null);

  const loadTokenStatus = useCallback(async () => {
    setTokenStatusError(false);
    try {
      const res = await fetch("/api/token");
      if (!res.ok) throw new Error();
      setTokenStatus(await res.json());
    } catch {
      setTokenStatusError(true);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") loadTokenStatus();
  }, [status, loadTokenStatus]);

  const generateToken = async () => {
    setTokenBusy(true);
    setTokenError(null);
    try {
      const res = await fetch("/api/token", { method: "POST" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setNewToken(data.token);
      setTokenCopied(false);
      setCopyFailed(false);
      setTokenStatus({ hasToken: true, createdAt: new Date().toISOString() });
    } catch {
      setTokenError("Couldn't create a token. Check your connection and try again.");
    } finally {
      setTokenBusy(false);
      setTokenConfirm(null);
    }
  };

  const revokeToken = async () => {
    setTokenBusy(true);
    setTokenError(null);
    try {
      const res = await fetch("/api/token", { method: "DELETE" });
      if (!res.ok) throw new Error();
      setNewToken(null);
      setTokenStatus({ hasToken: false, createdAt: null });
    } catch {
      setTokenError("Couldn't revoke the token. It still works; try again.");
    } finally {
      setTokenBusy(false);
      setTokenConfirm(null);
    }
  };

  const copyToken = async () => {
    if (!newToken) return;
    try {
      await navigator.clipboard.writeText(newToken);
      setTokenCopied(true);
      setCopyFailed(false);
    } catch {
      // Clipboard can be blocked; select the token so the user can copy it by hand.
      const el = tokenTextRef.current;
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setCopyFailed(true);
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/landing");
  }, [status, router]);

  if (status === "loading") {
    return (
      <Flex minH="200px" align="center" justify="center">
        <Text color={T.muted} fontSize="sm">loading…</Text>
      </Flex>
    );
  }
  if (!session) return null;

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!newCategoryName.trim()) return setFormError("Name the category first");
    if (newCategoryName.trim().length > 50) return setFormError("Keep the category name under 50 characters");
    setIsSubmitting(true);
    const success = await createCategory(newCategoryName);
    if (success) setNewCategoryName("");
    setIsSubmitting(false);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    setDeletingCategory(true);
    const ok = await deleteCategory(categoryToDelete.id);
    setDeletingCategory(false);
    if (ok) {
      setCategoryToDelete(null);
      onClose();
    }
  };

  return (
    <>
      <Head>
        <title>Profile · Pocket Links</title>
        <meta name="description" content="Manage your profile, categories, and extension token" />
      </Head>

      <PageHeader title="Profile" />

      <Box maxW="640px" mx="auto" px={4} py={8}>
        {/* User info */}
        <Box
          bg={T.surface}
          border="1px solid"
          borderColor={T.border}
          borderRadius="6px"
          p={5}
          mb={6}
        >
          <Text as="h2" fontSize="md" fontWeight="600" color={T.text} mb={4}>
            Account
          </Text>
          <VStack align="start" spacing={3}>
            <Flex align="center" gap={3}>
              <Box
                w="40px"
                h="40px"
                borderRadius="full"
                bg={T.accentSoft}
                border="1px solid"
                borderColor={T.border}
                display="flex"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
              >
                <Text fontSize="13px" color={T.accent} fontWeight="700">
                  {(session.user?.name || "?").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()}
                </Text>
              </Box>
              <Box>
                <Text fontSize="sm" fontWeight="600" color={T.text}>
                  {session.user?.name || "No name"}
                </Text>
                <Text fontSize="xs" color={T.muted}>
                  {session.user?.email}
                </Text>
              </Box>
            </Flex>
          </VStack>
        </Box>

        {/* Browser extension */}
        <Box
          id="extension"
          scrollMarginTop="16px"
          bg={T.surface}
          border="1px solid"
          borderColor={T.border}
          borderRadius="6px"
          p={5}
          mb={6}
        >
          <Text as="h2" fontSize="md" fontWeight="600" color={T.text} mb={4}>
            Browser extension
          </Text>
          <Text fontSize="sm" color={T.text} mb={3}>
            Save any page from Chrome in one click. Connect the extension in three steps:
          </Text>
          <Box as="ol" fontSize="sm" color={T.muted} pl={5} mb={5} sx={{ "& li": { mb: 1.5, pl: 1 } }}>
            <li>
              {EXTENSION_INSTALL_URL ? (
                <>
                  <Text
                    as="a"
                    href={EXTENSION_INSTALL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    color={T.accent}
                    textDecoration="underline"
                    textUnderlineOffset="3px"
                  >
                    Install the Pocket Links extension
                  </Text>{" "}
                  in Chrome.
                </>
              ) : (
                <>Install the Pocket Links extension in Chrome.</>
              )}
            </li>
            <li>Generate a token below and copy it.</li>
            <li>
              Open the extension, click the gear icon, and paste the token
              {origin ? (
                <>
                  . Set the server to{" "}
                  <Text as="span" fontFamily="mono" color={T.text}>
                    {origin}
                  </Text>
                  .
                </>
              ) : (
                "."
              )}
            </li>
          </Box>

          {newToken ? (
            <Box mb={4}>
              <HStack
                bg={T.bg}
                border="1px solid"
                borderColor={T.border}
                borderRadius="6px"
                px={3}
                py={2}
                spacing={2}
              >
                <Text
                  ref={tokenTextRef}
                  fontSize="xs"
                  fontFamily="mono"
                  color={T.accent}
                  wordBreak="break-all"
                  flex="1"
                >
                  {newToken}
                </Text>
                <IconButton
                  sx={coarseTarget}
                  aria-label={tokenCopied ? "Token copied" : "Copy token"}
                  icon={tokenCopied ? <MdCheck /> : <MdContentCopy />}
                  size="xs"
                  variant="ghost"
                  color={tokenCopied ? T.accent : T.muted}
                  onClick={copyToken}
                  _hover={{ color: T.text, bg: T.border }}
                  flexShrink={0}
                />
              </HStack>
              <Text fontSize="xs" color={T.warning} mt={2} role="status">
                {copyFailed
                  ? "Couldn't copy automatically. The token is selected; press ⌘C or Ctrl+C."
                  : "Copy it now. It won't be shown again."}
              </Text>
            </Box>
          ) : tokenStatusError ? (
            <Text fontSize="sm" color={T.muted} mb={4}>
              Couldn&rsquo;t check whether you have a token.{" "}
              <Text
                as="button"
                color={T.text}
                textDecoration="underline"
                textUnderlineOffset="3px"
                onClick={loadTokenStatus}
              >
                Try again
              </Text>
            </Text>
          ) : tokenStatus?.hasToken ? (
            <Text fontSize="sm" color={T.muted} mb={4}>
              <Text as="span" color={T.success}>●</Text> Connected
              {tokenStatus.createdAt
                ? ` · token created ${formatDate(tokenStatus.createdAt)}`
                : ""}
            </Text>
          ) : tokenStatus ? (
            <Text fontSize="sm" color={T.muted} mb={4}>
              No token yet.
            </Text>
          ) : null}

          {tokenError && (
            <Text fontSize="sm" color={T.danger} mb={4} role="alert">
              {tokenError}
            </Text>
          )}

          <HStack>
            <Button
              size="sm"
              bg={T.accent}
              color={T.onAccent}
              fontWeight="700"
              fontSize="sm"
              borderRadius="6px"
              isLoading={tokenBusy && !tokenConfirm}
              isDisabled={tokenStatusError}
              onClick={() => (tokenStatus?.hasToken ? setTokenConfirm("regenerate") : generateToken())}
              _hover={{ bg: T.accentHover }}
            >
              {tokenStatus?.hasToken ? "Regenerate" : "Generate token"}
            </Button>
            {tokenStatus?.hasToken && (
              <Button
                size="sm"
                variant="ghost"
                color={T.muted}
                border="1px solid"
                borderColor={T.inputBorder}
                isDisabled={tokenBusy}
                onClick={() => setTokenConfirm("revoke")}
                _hover={{ color: T.danger, bg: T.border }}
              >
                Revoke
              </Button>
            )}
          </HStack>
        </Box>

        {/* Manage categories */}
        <Box
          bg={T.surface}
          border="1px solid"
          borderColor={T.border}
          borderRadius="6px"
          overflow="hidden"
        >
          <Box px={5} pt={5} pb={4} borderBottom="1px solid" borderColor={T.border}>
            <Text as="h2" fontSize="md" fontWeight="600" color={T.text} mb={4}>
              Categories
            </Text>
            <form onSubmit={handleAddCategory}>
              <FormControl isInvalid={!!formError}>
                <HStack>
                  <Input
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name"
                    aria-label="New category name"
                    maxLength={50}
                    bg={T.bg}
                    border="1px solid"
                    borderColor={T.inputBorder}
                    color={T.text}
                    fontSize="sm"
                    borderRadius="6px"
                    _placeholder={{ color: T.muted }}
                    _hover={{ borderColor: T.inputBorderHover }}
                    _focus={{ borderColor: T.focus, boxShadow: `0 0 0 1px ${T.focus}` }}
                  />
                  <Button
                    type="submit"
                    bg={T.accent}
                    color={T.onAccent}
                    fontWeight="700"
                    fontSize="sm"
                    borderRadius="6px"
                    leftIcon={<MdAdd />}
                    isLoading={isSubmitting}
                    _hover={{ bg: T.accentHover }}
                    flexShrink={0}
                  >
                    Add
                  </Button>
                </HStack>
                {formError && (
                  <FormErrorMessage fontSize="xs" color={T.danger}>{formError}</FormErrorMessage>
                )}
              </FormControl>
            </form>
          </Box>

          {isLoading ? (
            <Box px={5} py={4}>
              <Text fontSize="sm" color={T.muted}>loading…</Text>
            </Box>
          ) : categories.length === 0 ? (
            <Box px={5} py={8} textAlign="center">
              <Text fontSize="sm" color={T.muted}>No categories yet. Add one above, or create one while saving a link.</Text>
            </Box>
          ) : (
            <VStack spacing={0} align="stretch">
              {categories.map((category) => (
                <Flex
                  key={category.id}
                  align="center"
                  justify="space-between"
                  px={5}
                  py={3}
                  borderBottom="1px solid"
                  borderColor={T.border}
                  _last={{ borderBottom: "none" }}
                  _hover={{ bg: T.rowHover }}
                  role="group"
                >
                  {renaming?.id === category.id ? (
                    <Input
                      autoFocus
                      size="sm"
                      maxW="260px"
                      value={renaming.name}
                      maxLength={50}
                      aria-label={`New name for ${category.name}`}
                      isDisabled={renameBusy}
                      onChange={(e) => setRenaming({ id: category.id, name: e.target.value })}
                      onBlur={saveRename}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveRename();
                        if (e.key === "Escape") setRenaming(null);
                      }}
                      bg={T.bg}
                      border="1px solid"
                      borderColor={T.inputBorder}
                      borderRadius="5px"
                      color={T.text}
                      _focusVisible={{ borderColor: T.focus, boxShadow: `0 0 0 1px ${T.focus}` }}
                    />
                  ) : (
                    <HStack spacing={3} minW={0}>
                      <Box
                        w="14px"
                        h="8px"
                        flexShrink={0}
                        borderRadius="2px 5px 2px 5px"
                        transform="skew(-12deg)"
                        bg={categoryTint(category.id, categoryOrder).fill}
                        aria-hidden
                      />
                      <Text
                        as={NextLink}
                        href={`/category/${encodeURIComponent(category.name)}`}
                        fontSize="sm"
                        color={T.text}
                        noOfLines={1}
                        _hover={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
                        _focusVisible={focusRing}
                      >
                        {category.name}
                      </Text>
                      <Text fontSize="11px" color={T.muted} fontFamily="mono" flexShrink={0}>
                        {category._count?.links ?? 0} {(category._count?.links ?? 0) === 1 ? "link" : "links"}
                      </Text>
                    </HStack>
                  )}
                  <HStack spacing={0.5} flexShrink={0}>
                    <IconButton
                      aria-label={`Rename category ${category.name}`}
                      icon={<MdEdit />}
                      size="xs"
                      variant="ghost"
                      color={T.muted}
                      sx={{ ...revealStyles(), ...coarseTarget }}
                      _hover={{ color: T.text, bg: T.border }}
                      _focusVisible={focusRing}
                      onClick={() => setRenaming({ id: category.id, name: category.name })}
                    />
                    <IconButton
                      aria-label={`Delete category ${category.name}`}
                      icon={<MdDelete />}
                      size="xs"
                      variant="ghost"
                      color={T.muted}
                      sx={{ ...revealStyles(), ...coarseTarget }}
                      _hover={{ color: T.danger, bg: T.border }}
                      _focusVisible={focusRing}
                      onClick={() => {
                        setCategoryToDelete({
                          id: category.id,
                          name: category.name,
                          links: category._count?.links ?? 0,
                        });
                        onOpen();
                      }}
                    />
                  </HStack>
                </Flex>
              ))}
            </VStack>
          )}
        </Box>
      </Box>

      <ConfirmDeleteModal
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={confirmDelete}
        isLoading={deletingCategory}
        title={`Delete “${categoryToDelete?.name ?? ""}”?`}
        description={
          categoryToDelete && categoryToDelete.links > 0
            ? `Its ${categoryToDelete.links} ${categoryToDelete.links === 1 ? "link stays" : "links stay"} saved, just without a category. You can't undo this.`
            : "The category is empty, so no links are affected. You can't undo this."
        }
      />

      <ConfirmDeleteModal
        isOpen={tokenConfirm === "regenerate"}
        onClose={() => setTokenConfirm(null)}
        onConfirm={generateToken}
        isLoading={tokenBusy}
        title="Regenerate your token?"
        description="Your current token stops working right away. The extension won't save links until you paste the new token into its settings."
        confirmLabel="Regenerate"
      />
      <ConfirmDeleteModal
        isOpen={tokenConfirm === "revoke"}
        onClose={() => setTokenConfirm(null)}
        onConfirm={revokeToken}
        isLoading={tokenBusy}
        title="Revoke your token?"
        description="The extension is disconnected right away. You can generate a new token whenever you want to reconnect it."
        confirmLabel="Revoke"
      />
    </>
  );
}

ProfilePage.Layout = DashboardLayout;

export default ProfilePage;
