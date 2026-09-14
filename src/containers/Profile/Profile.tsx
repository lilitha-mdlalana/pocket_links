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
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
} from "@chakra-ui/react";
import { MdDelete, MdAdd, MdContentCopy, MdCheck } from "react-icons/md";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useRef, useState, useEffect } from "react";
import { useCategories } from "@/hooks/useCategories";
import DashboardLayout from "@/layouts/DashboardLayout";
import { T } from "@/styles/tokens";

function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { categories, isLoading, createCategory, deleteCategory } = useCategories();

  const [newCategoryName, setNewCategoryName] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: string; name: string } | null>(null);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef(null);

  // Extension API token
  const [tokenStatus, setTokenStatus] = useState<{ hasToken: boolean; createdAt: string | null } | null>(null);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [tokenBusy, setTokenBusy] = useState(false);
  const [tokenCopied, setTokenCopied] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/token")
      .then((r) => (r.ok ? r.json() : null))
      .then(setTokenStatus)
      .catch(() => setTokenStatus(null));
  }, [status]);

  const generateToken = async () => {
    setTokenBusy(true);
    try {
      const res = await fetch("/api/token", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setNewToken(data.token);
        setTokenCopied(false);
        setTokenStatus({ hasToken: true, createdAt: new Date().toISOString() });
      }
    } finally {
      setTokenBusy(false);
    }
  };

  const revokeToken = async () => {
    setTokenBusy(true);
    try {
      const res = await fetch("/api/token", { method: "DELETE" });
      if (res.ok) {
        setNewToken(null);
        setTokenStatus({ hasToken: false, createdAt: null });
      }
    } finally {
      setTokenBusy(false);
    }
  };

  const copyToken = async () => {
    if (!newToken) return;
    await navigator.clipboard.writeText(newToken);
    setTokenCopied(true);
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/landing");
  }, [status, router]);

  if (status === "loading") {
    return (
      <Flex minH="200px" align="center" justify="center">
        <Text color={T.muted} fontSize="sm" fontFamily="monospace">loading…</Text>
      </Flex>
    );
  }
  if (!session) return null;

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!newCategoryName.trim()) return setFormError("Tag name is required");
    if (newCategoryName.trim().length > 50) return setFormError("Tag name must be 50 characters or less");
    setIsSubmitting(true);
    const success = await createCategory(newCategoryName);
    if (success) setNewCategoryName("");
    setIsSubmitting(false);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    await deleteCategory(categoryToDelete.id);
    setCategoryToDelete(null);
    onClose();
  };

  return (
    <>
      <Head>
        <title>Pocket Links | Profile</title>
        <meta name="description" content="Manage your profile and tags" />
      </Head>

      {/* Page header */}
      <Flex
        align="center"
        px={4}
        py={4}
        borderBottom="1px solid"
        borderColor={T.border}
      >
        <Text fontSize="lg" fontWeight="700" color={T.text}>Profile</Text>
      </Flex>

      <Box maxW="640px" mx="auto" px={4} py={8}>
        {/* User info */}
        <Box
          bg={T.surface}
          border="1px solid"
          borderColor={T.border}
          borderRadius="10px"
          p={5}
          mb={6}
        >
          <Text fontSize="xs" color={T.muted} fontFamily="monospace" letterSpacing="0.08em" textTransform="uppercase" mb={4}>
            account
          </Text>
          <VStack align="start" spacing={3}>
            <Flex align="center" gap={3}>
              <Box
                w="40px"
                h="40px"
                borderRadius="full"
                bg="#1a2e05"
                border="1px solid"
                borderColor={T.border}
                display="flex"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
              >
                <Text fontSize="13px" color={T.green} fontWeight="700">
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

        {/* Extension token */}
        <Box
          bg={T.surface}
          border="1px solid"
          borderColor={T.border}
          borderRadius="10px"
          p={5}
          mb={6}
        >
          <Text fontSize="xs" color={T.muted} fontFamily="monospace" letterSpacing="0.08em" textTransform="uppercase" mb={4}>
            extension token
          </Text>
          <Text fontSize="sm" color={T.muted} mb={4}>
            Use this token to connect the browser extension. Generating a new
            token replaces the old one.
          </Text>

          {newToken ? (
            <Box mb={4}>
              <HStack
                bg="#0b0b0b"
                border="1px solid"
                borderColor={T.border}
                borderRadius="6px"
                px={3}
                py={2}
                spacing={2}
              >
                <Text
                  fontSize="xs"
                  fontFamily="monospace"
                  color={T.green}
                  wordBreak="break-all"
                  flex="1"
                >
                  {newToken}
                </Text>
                <IconButton
                  aria-label="Copy token"
                  icon={tokenCopied ? <MdCheck /> : <MdContentCopy />}
                  size="xs"
                  variant="ghost"
                  color={tokenCopied ? T.green : T.muted}
                  onClick={copyToken}
                  _hover={{ color: T.text, bg: T.border }}
                  flexShrink={0}
                />
              </HStack>
              <Text fontSize="xs" color="#f59e0b" mt={2}>
                Copy it now — it won&apos;t be shown again.
              </Text>
            </Box>
          ) : tokenStatus?.hasToken ? (
            <Text fontSize="xs" color={T.muted} fontFamily="monospace" mb={4}>
              token active
              {tokenStatus.createdAt
                ? ` · created ${new Date(tokenStatus.createdAt).toLocaleDateString()}`
                : ""}
            </Text>
          ) : (
            <Text fontSize="xs" color={T.muted} fontFamily="monospace" mb={4}>
              no token yet
            </Text>
          )}

          <HStack>
            <Button
              size="sm"
              bg={T.green}
              color="#0b0b0b"
              fontWeight="700"
              fontSize="sm"
              borderRadius="6px"
              isLoading={tokenBusy}
              onClick={generateToken}
              _hover={{ bg: "#a3e635" }}
            >
              {tokenStatus?.hasToken ? "Regenerate" : "Generate token"}
            </Button>
            {tokenStatus?.hasToken && (
              <Button
                size="sm"
                variant="ghost"
                color={T.muted}
                border="1px solid"
                borderColor={T.border}
                isDisabled={tokenBusy}
                onClick={revokeToken}
                _hover={{ color: "#ef4444", bg: T.border }}
              >
                Revoke
              </Button>
            )}
          </HStack>
        </Box>

        {/* Manage tags */}
        <Box
          bg={T.surface}
          border="1px solid"
          borderColor={T.border}
          borderRadius="10px"
          overflow="hidden"
        >
          <Box px={5} pt={5} pb={4} borderBottom="1px solid" borderColor={T.border}>
            <Text fontSize="xs" color={T.muted} fontFamily="monospace" letterSpacing="0.08em" textTransform="uppercase" mb={4}>
              tags
            </Text>
            <form onSubmit={handleAddCategory}>
              <FormControl isInvalid={!!formError}>
                <HStack>
                  <Input
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New tag name"
                    maxLength={50}
                    bg="#0b0b0b"
                    border="1px solid"
                    borderColor={T.border}
                    color={T.text}
                    fontSize="sm"
                    borderRadius="6px"
                    _placeholder={{ color: T.muted }}
                    _hover={{ borderColor: T.borderHover }}
                    _focus={{ borderColor: T.green, boxShadow: "none" }}
                  />
                  <Button
                    type="submit"
                    bg={T.green}
                    color="#0b0b0b"
                    fontWeight="700"
                    fontSize="sm"
                    borderRadius="6px"
                    leftIcon={<MdAdd />}
                    isLoading={isSubmitting}
                    _hover={{ bg: "#a3e635" }}
                    flexShrink={0}
                  >
                    Add
                  </Button>
                </HStack>
                {formError && (
                  <FormErrorMessage fontSize="xs" color="#ef4444">{formError}</FormErrorMessage>
                )}
              </FormControl>
            </form>
          </Box>

          {isLoading ? (
            <Box px={5} py={4}>
              <Text fontSize="sm" color={T.muted} fontFamily="monospace">loading…</Text>
            </Box>
          ) : categories.length === 0 ? (
            <Box px={5} py={8} textAlign="center">
              <Text fontSize="sm" color={T.muted}>No tags yet.</Text>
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
                  _hover={{ bg: "#0f0f0f" }}
                  role="group"
                >
                  <HStack spacing={3}>
                    <Text fontSize="sm" color={T.text}>{category.name}</Text>
                    <Box
                      px="8px"
                      py="2px"
                      border="1px solid"
                      borderColor={T.border}
                      borderRadius="4px"
                    >
                      <Text fontSize="11px" color={T.muted} fontFamily="monospace">
                        {category._count?.links ?? 0}
                      </Text>
                    </Box>
                  </HStack>
                  <IconButton
                    aria-label="Delete tag"
                    icon={<MdDelete />}
                    size="xs"
                    variant="ghost"
                    color={T.muted}
                    opacity={0}
                    _groupHover={{ opacity: 1 }}
                    _hover={{ color: "#ef4444", bg: T.border }}
                    transition="all 0.15s"
                    onClick={() => {
                      if ((category._count?.links ?? 0) === 0) {
                        setCategoryToDelete({ id: category.id, name: category.name });
                        onOpen();
                      }
                    }}
                    isDisabled={(category._count?.links ?? 0) > 0}
                    title={
                      (category._count?.links ?? 0) > 0
                        ? "Cannot delete tag with links"
                        : "Delete tag"
                    }
                  />
                </Flex>
              ))}
            </VStack>
          )}
        </Box>
      </Box>

      <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose}>
        <AlertDialogOverlay>
          <AlertDialogContent bg={T.surface} border="1px solid" borderColor={T.border} borderRadius="10px">
            <AlertDialogHeader fontSize="md" fontWeight="600" color={T.text} borderBottom="1px solid" borderColor={T.border} py={4}>
              Delete tag
            </AlertDialogHeader>
            <AlertDialogBody py={4}>
              <Text fontSize="sm" color={T.muted}>
                Delete &ldquo;<Text as="span" color={T.text}>{categoryToDelete?.name}</Text>&rdquo;? This cannot be undone.
              </Text>
            </AlertDialogBody>
            <AlertDialogFooter gap={2} borderTop="1px solid" borderColor={T.border} py={3}>
              <Button
                ref={cancelRef}
                onClick={onClose}
                variant="ghost"
                size="sm"
                color={T.muted}
                border="1px solid"
                borderColor={T.border}
                _hover={{ color: T.text, bg: T.border }}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                bg="#ef4444"
                color="white"
                fontWeight="700"
                borderRadius="6px"
                onClick={confirmDelete}
                _hover={{ bg: "#dc2626" }}
              >
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
}

ProfilePage.Layout = DashboardLayout;

export default ProfilePage;
