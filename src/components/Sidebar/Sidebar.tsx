"use client";
import {
  Avatar,
  Box,
  CloseButton,
  Flex,
  Icon,
  Input,
  Text,
  Drawer,
  DrawerContent,
  DrawerOverlay,
  useDisclosure,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  MenuItemOption,
  MenuOptionGroup,
  Button,
  IconButton,
  Spinner,
  useBreakpointValue,
} from "@chakra-ui/react";
import { FiMenu, FiSearch, FiHome, FiPlus, FiX } from "react-icons/fi";
import { MdPushPin } from "react-icons/md";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import CreateLinkModal from "../Modal/CreateLinkModal";
import { useCategories } from "@/hooks/useCategories";
import { SidebarProps } from "@/types/types";
import { T, categoryTint } from "@/styles/tokens";
import Mark from "@/components/Brand/Mark";
import { Wordmark } from "@/components/Brand/LogoMark";
import { useAppearance, type Appearance } from "@/hooks/useAppearance";
import { onOpenCreateLink } from "@/utils/uiEvents";
import { coarseTarget, focusRing } from "@/styles/interaction";

const NAV_ITEMS = [
  { name: "All Links", icon: FiHome, href: "/" },
  { name: "Pinned", icon: MdPushPin, href: "/pinned" },
];

const SidebarContent = ({ onClose, ...rest }: SidebarProps) => {
  const router = useRouter();
  const { categories, isLoading, loadFailed, createCategory, refreshCategories } = useCategories();
  // Same creation order the pages use, so a category's colour matches everywhere.
  const categoryOrder = categories.map((c) => c.id).sort();
  const activeCategory =
    router.pathname === "/category/[name]" && typeof router.query.name === "string"
      ? router.query.name.toLowerCase()
      : null;
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <Box
      w="220px"
      h="100vh"
      bg={T.sidebar}
      borderRight="1px solid"
      borderColor={T.border}
      position="fixed"
      top={0}
      left={0}
      display="flex"
      flexDirection="column"
      overflowY="auto"
      zIndex={20}
      {...rest}
    >
      {/* Logo */}
      <Flex align="center" gap={2} px={4} pt={4} pb={3}>
        <Wordmark />
        <CloseButton
          display={{ base: "flex", md: "none" }}
          onClick={onClose}
          ml="auto"
          color={T.muted}
          size="sm"
          aria-label="Close menu"
        />
      </Flex>

      <Box as="nav" aria-label="Main">
      {/* Nav items */}
      <Box as="ul" listStyleType="none" px={2} mb={2}>
        {NAV_ITEMS.map((item) => {
          const active = item.name === "All Links"
            ? router.pathname === "/"
            : item.name === "Pinned"
            ? router.pathname === "/pinned"
            : false;
          return (
            <Box as="li" key={item.name}>
            <Link href={item.href} aria-current={active ? "page" : undefined} style={{ textDecoration: "none" }}>
              <Flex
                align="center"
                justify="space-between"
                px={3}
                py="7px"
                borderRadius="6px"
                bg={active ? T.activeNavBg : "transparent"}
                mb="1px"
                cursor="pointer"
                _hover={{ bg: T.surfaceHover }}
                transition="background 0.1s"
                role="group"
              >
                <Flex align="center" gap={2.5}>
                  <Icon
                    as={item.icon}
                    fontSize="14px"
                    color={active ? T.text : T.muted}
                    _groupHover={{ color: T.text }}
                  />
                  <Text
                    fontSize="sm"
                    color={active ? T.text : T.muted}
                    fontWeight={active ? "600" : "400"}
                    _groupHover={{ color: T.text }}
                  >
                    {active ? <Mark>{item.name}</Mark> : item.name}
                  </Text>
                </Flex>
              </Flex>
            </Link>
            </Box>
          );
        })}
      </Box>

      {/* Categories */}
      <Box px={4} mt={2}>
        <Flex align="center" justify="space-between" mb={2}>
          <Text
            as="h2"
            id="sidebar-categories"
            fontSize="11px"
            color={T.muted}
            letterSpacing="0.08em"
            textTransform="uppercase"
          >
            Categories
          </Text>
          <IconButton
            aria-label="New category"
            title="New category"
            icon={<FiPlus />}
            size="xs"
            variant="ghost"
            color={T.muted}
            minW="20px"
            h="20px"
            sx={coarseTarget}
            _hover={{ color: T.text, bg: T.surfaceHover }}
            onClick={() => setAdding(true)}
          />
        </Flex>
        {adding && (
          <Box mb={2}>
            <Input
              autoFocus
              size="sm"
              value={newName}
              maxLength={50}
              placeholder="Category name"
              aria-label="New category name"
              isDisabled={saving}
              onChange={(e) => setNewName(e.target.value)}
              onBlur={() => !newName.trim() && setAdding(false)}
              onKeyDown={async (e) => {
                if (e.key === "Escape") {
                  setAdding(false);
                  setNewName("");
                }
                if (e.key === "Enter" && newName.trim()) {
                  setSaving(true);
                  const ok = await createCategory(newName);
                  setSaving(false);
                  if (ok) {
                    setAdding(false);
                    setNewName("");
                  }
                }
              }}
              bg={T.bg}
              border="1px solid"
              borderColor={T.inputBorder}
              borderRadius="5px"
              color={T.text}
              fontSize="sm"
              _placeholder={{ color: T.muted }}
              _focusVisible={{ borderColor: T.focus, boxShadow: `0 0 0 1px ${T.focus}` }}
            />
            <Text fontSize="11px" color={T.muted} mt={1}>
              Enter to create · Esc to cancel
            </Text>
          </Box>
        )}
        {isLoading && categories.length === 0 && <Spinner size="xs" color={T.muted} />}
        {!isLoading && loadFailed && (
          <Text fontSize="xs" color={T.muted} px={2}>
            Couldn&rsquo;t load categories.{" "}
            <Text
              as="button"
              color={T.text}
              textDecoration="underline"
              textUnderlineOffset="2px"
              _focusVisible={focusRing}
              onClick={() => refreshCategories()}
            >
              Retry
            </Text>
          </Text>
        )}
        {!isLoading && !loadFailed && categories.length === 0 && !adding && (
          <Text fontSize="xs" color={T.muted} px={2}>
            No categories yet.
          </Text>
        )}
        <Box as="ul" listStyleType="none" aria-labelledby="sidebar-categories" pb={4}>
        {categories.map((cat) => {
          const active = activeCategory === cat.name.toLowerCase();
          return (
          <Box as="li" key={cat.id}>
          <Link
            href={`/category/${encodeURIComponent(cat.name)}`}
            aria-current={active ? "page" : undefined}
            style={{ textDecoration: "none" }}
          >
            <Flex
              align="center"
              justify="space-between"
              gap={2}
              py="5px"
              px={2}
              borderRadius="5px"
              cursor="pointer"
              bg={active ? T.activeNavBg : "transparent"}
              _hover={{ bg: T.surfaceHover }}
              transition="background 0.1s"
              role="group"
            >
              <Flex align="center" gap={2} minW={0}>
                <Box
                  as="span"
                  w="14px"
                  h="8px"
                  flexShrink={0}
                  borderRadius="2px 5px 2px 5px"
                  transform="skew(-12deg)"
                  bg={categoryTint(cat.id, categoryOrder).fill}
                  aria-hidden
                />
                <Text
                  fontSize="sm"
                  color={active ? T.text : T.muted}
                  fontWeight={active ? "600" : "400"}
                  noOfLines={1}
                  _groupHover={{ color: T.text }}
                >
                  {active ? <Mark>{cat.name}</Mark> : cat.name}
                </Text>
              </Flex>
              <Text fontSize="xs" color={T.muted} fontFamily="mono" flexShrink={0}>
                {cat._count?.links ?? 0}
              </Text>
            </Flex>
          </Link>
          </Box>
          );
        })}
        </Box>
      </Box>
      </Box>
    </Box>
  );
};

const SidebarWithHeader = ({ children }: { children: React.ReactNode }) => {
  const { isOpen: drawerOpen, onOpen: openDrawer, onClose: closeDrawer } = useDisclosure();
  const { isOpen: createOpen, onOpen: openCreate, onClose: closeCreate } = useDisclosure();
  useEffect(() => onOpenCreateLink(openCreate), [openCreate]);
  const { data: session } = useSession();
  const [appearance, setAppearance] = useAppearance();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState((router.query.q as string) || "");

  // The layout stays mounted between pages, so close the mobile drawer on navigation.
  useEffect(() => {
    router.events.on("routeChangeStart", closeDrawer);
    return () => router.events.off("routeChangeStart", closeDrawer);
  }, [router.events, closeDrawer]);

  useEffect(() => {
    setSearchTerm((router.query.q as string) || "");
  }, [router.query.q]);

  const runSearch = () => {
    const trimmed = searchTerm.trim();
    const query = trimmed ? { q: trimmed } : {};
    router.push({ pathname: "/", query });
  };

  const clearSearch = () => {
    setSearchTerm("");
    if (router.query.q) router.push({ pathname: "/" });
  };

  const searchPlaceholder = useBreakpointValue(
    { base: "Search links", md: "Search links, categories, domains…" },
    { fallback: "md" },
  );

  return (
    <Box minH="100vh" bg={T.bg} display="flex">
      {/* Fixed sidebar — desktop */}
      <SidebarContent onClose={closeDrawer} display={{ base: "none", md: "flex" }} />

      {/* Mobile drawer */}
      <Drawer isOpen={drawerOpen} placement="left" onClose={closeDrawer} size="xs">
        <DrawerOverlay />
        <DrawerContent bg={T.sidebar} maxW="220px">
          <SidebarContent onClose={closeDrawer} display="flex" position="relative" w="full" h="full" />
        </DrawerContent>
      </Drawer>

      {/* Right panel */}
      <Box
        ml={{ base: 0, md: "220px" }}
        flex={1}
        display="flex"
        flexDirection="column"
        minW={0}
        minH="100vh"
      >
        {/* Top bar */}
        <Flex
          h="52px"
          align="center"
          px={4}
          gap={3}
          borderBottom="1px solid"
          borderColor={T.border}
          bg={T.bg}
          flexShrink={0}
        >
          {/* Mobile menu toggle */}
          <IconButton
            display={{ base: "flex", md: "none" }}
            onClick={openDrawer}
            variant="ghost"
            aria-label="Open menu"
            sx={coarseTarget}
            icon={<FiMenu />}
            color={T.muted}
            size="sm"
            _hover={{ color: T.text, bg: T.surface }}
          />

          {/* Search */}
          <Flex
            flex={1}
            maxW="480px"
            align="center"
            gap={2}
            bg={T.surface}
            border="1px solid"
            borderColor={T.inputBorder}
            borderRadius="6px"
            px={3}
            py="6px"
            _hover={{ borderColor: T.inputBorderHover }}
            _focusWithin={{ borderColor: T.focus, boxShadow: `0 0 0 1px ${T.focus}` }}
          >
            <Icon as={FiSearch} color={T.muted} fontSize="13px" flexShrink={0} />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") runSearch();
                if (e.key === "Escape" && searchTerm) {
                  e.preventDefault();
                  clearSearch();
                }
              }}
              type="search"
              enterKeyHint="search"
              placeholder={searchPlaceholder}
              aria-label="Search links"
              variant="unstyled"
              fontSize="sm"
              color={T.text}
              flex={1}
              _placeholder={{ color: T.muted }}
              sx={{ "&::-webkit-search-cancel-button": { display: "none" } }}
            />
            {searchTerm && (
              <IconButton
                aria-label="Clear search"
                icon={<FiX />}
                size="xs"
                variant="ghost"
                color={T.muted}
                minW="20px"
                h="20px"
                _hover={{ color: T.text, bg: T.surfaceHover }}
                _focusVisible={focusRing}
                sx={coarseTarget}
                onClick={clearSearch}
              />
            )}
          </Flex>

          {/* Right actions */}
          <Flex align="center" gap={2} ml="auto">
            <Button
              onClick={openCreate}
              _focusVisible={focusRing}
              bg={T.accent}
              color={T.onAccent}
              fontWeight="700"
              size="sm"
              borderRadius="6px"
              fontSize="sm"
              px={3}
              leftIcon={<FiPlus strokeWidth={3} />}
              _hover={{ bg: T.accentHover }}
              transition="background 0.15s"
              flexShrink={0}
            >
              Add link
            </Button>

            <Menu>
              <MenuButton
                aria-label="Account menu"
                borderRadius="full"
                _focusVisible={{ outline: `2px solid ${T.focus}`, outlineOffset: "2px" }}
                sx={coarseTarget}
              >
                <Avatar
                  size="sm"
                  w="30px"
                  h="30px"
                  name={session?.user?.name || session?.user?.email || undefined}
                  src={session?.user?.image || undefined}
                  bg={T.accentSoft}
                  color={T.accent}
                  fontWeight="700"
                  border="1px solid"
                  borderColor={T.border}
                  _hover={{ borderColor: T.accent }}
                  transition="border-color 0.15s"
                  sx={{ "& > div": { fontSize: "10px" } }}
                />
              </MenuButton>
              <MenuList bg={T.surface} borderColor={T.border} minW="180px" py={1}>
                <MenuItem
                  as={Link}
                  href="/profile"
                  bg="transparent"
                  color={T.text}
                  fontSize="sm"
                  _hover={{ bg: T.rowHover }}
                >
                  Profile
                </MenuItem>
                <MenuDivider borderColor={T.border} />
                <MenuOptionGroup
                  title="Appearance"
                  type="radio"
                  value={appearance}
                  onChange={(v) => setAppearance(v as Appearance)}
                  fontSize="xs"
                  color={T.muted}
                  fontWeight="500"
                >
                  {(["system", "light", "dark"] as const).map((a) => (
                    <MenuItemOption key={a} value={a} bg="transparent" color={T.text} fontSize="sm" _hover={{ bg: T.rowHover }}>
                      {a === "system" ? "Match device" : a === "light" ? "Light" : "Dark"}
                    </MenuItemOption>
                  ))}
                </MenuOptionGroup>
                <MenuDivider borderColor={T.border} />
                <MenuItem
                  onClick={() => signOut()}
                  bg="transparent"
                  color={T.muted}
                  fontSize="sm"
                  _hover={{ bg: T.surfaceHover, color: T.text }}
                >
                  Sign out
                </MenuItem>
              </MenuList>
            </Menu>
          </Flex>
        </Flex>

        {/* Page content */}
        <Box as="main" id="main" flex={1} overflowY="auto">
          {children}
        </Box>
      </Box>

      {/* Create link modal — controlled by top bar button */}
      <CreateLinkModal isOpen={createOpen} onClose={closeCreate} />
    </Box>
  );
};

export default SidebarWithHeader;
