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
  useDisclosure,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Button,
  IconButton,
  Spinner,
} from "@chakra-ui/react";
import { FiMenu, FiSearch, FiHome, FiPlus } from "react-icons/fi";
import { MdPushPin, MdFolderOpen } from "react-icons/md";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import CreateLinkModal from "../Modal/CreateLinkModal";
import { useCategories } from "@/hooks/useCategories";
import { SidebarProps } from "@/types/types";
import { T } from "@/styles/tokens";

const NAV_ITEMS = [
  { name: "All Links", icon: FiHome, href: "/" },
  { name: "Pinned", icon: MdPushPin, href: "/pinned" },
];

const SidebarContent = ({ onClose, ...rest }: SidebarProps) => {
  const router = useRouter();
  const { categories, isLoading } = useCategories();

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
        <Box w="20px" h="20px" bg={T.green} borderRadius="5px" flexShrink={0} />
        <Text fontWeight="700" fontSize="sm" color={T.text} letterSpacing="-0.3px">
          pocket<Text as="span" color={T.muted} fontWeight="400">links</Text>
        </Text>
        <CloseButton
          display={{ base: "flex", md: "none" }}
          onClick={onClose}
          ml="auto"
          color={T.muted}
          size="sm"
        />
      </Flex>

      {/* Nav items */}
      <Box px={2} mb={2}>
        {NAV_ITEMS.map((item) => {
          const active = item.name === "All Links"
            ? router.pathname === "/"
            : item.name === "Pinned"
            ? router.pathname === "/pinned"
            : false;
          return (
            <Link key={item.name} href={item.href} style={{ textDecoration: "none" }}>
              <Flex
                align="center"
                justify="space-between"
                px={3}
                py="7px"
                borderRadius="6px"
                bg={active ? T.activeNavBg : "transparent"}
                mb="1px"
                cursor="pointer"
                _hover={{ bg: T.activeNavBg }}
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
                    fontWeight={active ? "500" : "400"}
                    _groupHover={{ color: T.text }}
                  >
                    {item.name}
                  </Text>
                </Flex>
              </Flex>
            </Link>
          );
        })}
      </Box>

      {/* Categories */}
      <Box px={4} mt={2}>
        <Text
          fontSize="10px"
          color={T.muted}
          letterSpacing="0.08em"
          textTransform="uppercase"
          mb={2}
        >
          Categories
        </Text>
        {isLoading && <Spinner size="xs" color={T.muted} />}
        {categories.map((cat) => (
          <Link key={cat.id} href={`/category/${encodeURIComponent(cat.name)}`} style={{ textDecoration: "none" }}>
            <Flex
              align="center"
              justify="space-between"
              py="5px"
              px={2}
              borderRadius="5px"
              cursor="pointer"
              _hover={{ bg: T.activeNavBg }}
              transition="background 0.1s"
              role="group"
            >
              <Flex align="center" gap={2}>
                <Icon as={MdFolderOpen} fontSize="13px" color={T.muted} _groupHover={{ color: T.text }} />
                <Text fontSize="sm" color={T.muted} noOfLines={1} _groupHover={{ color: T.text }}>
                  {cat.name}
                </Text>
              </Flex>
              <Text fontSize="xs" color={T.muted} fontFamily="monospace">
                {cat._count?.links ?? 0}
              </Text>
            </Flex>
          </Link>
        ))}
      </Box>
    </Box>
  );
};

const SidebarWithHeader = ({ children }: { children: React.ReactNode }) => {
  const { isOpen: drawerOpen, onOpen: openDrawer, onClose: closeDrawer } = useDisclosure();
  const { isOpen: createOpen, onOpen: openCreate, onClose: closeCreate } = useDisclosure();
  const { data: session } = useSession();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState((router.query.q as string) || "");

  useEffect(() => {
    setSearchTerm((router.query.q as string) || "");
  }, [router.query.q]);

  const runSearch = () => {
    const trimmed = searchTerm.trim();
    const query = trimmed ? { q: trimmed } : {};
    router.push({ pathname: "/", query });
  };

  const userInitials = session?.user?.name
    ? session.user.name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <Box minH="100vh" bg={T.bg} display="flex">
      {/* Fixed sidebar — desktop */}
      <SidebarContent onClose={closeDrawer} display={{ base: "none", md: "flex" }} />

      {/* Mobile drawer */}
      <Drawer
        isOpen={drawerOpen}
        placement="left"
        onClose={closeDrawer}
        returnFocusOnClose={false}
        onOverlayClick={closeDrawer}
        size="xs"
      >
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
            aria-label="open menu"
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
            borderColor={T.border}
            borderRadius="6px"
            px={3}
            py="6px"
          >
            <Icon as={FiSearch} color={T.muted} fontSize="13px" flexShrink={0} />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") runSearch();
              }}
              placeholder="search links, tags, domains…"
              variant="unstyled"
              fontSize="sm"
              color={T.text}
              flex={1}
              _placeholder={{ color: T.muted }}
            />
          </Flex>

          {/* Right actions */}
          <Flex align="center" gap={2} ml="auto">
            <Button
              onClick={openCreate}
              bg={T.green}
              color="#0b0b0b"
              fontWeight="700"
              size="sm"
              borderRadius="6px"
              fontSize="sm"
              px={3}
              leftIcon={<FiPlus strokeWidth={3} />}
              _hover={{ bg: "#a3e635" }}
              transition="background 0.15s"
              flexShrink={0}
            >
              Add link
            </Button>

            <Menu>
              <MenuButton>
                <Flex
                  w="30px"
                  h="30px"
                  borderRadius="full"
                  bg="#1a2e05"
                  align="center"
                  justify="center"
                  cursor="pointer"
                  border="1px solid"
                  borderColor={T.border}
                  _hover={{ borderColor: T.green }}
                  transition="border-color 0.15s"
                >
                  <Text fontSize="10px" color={T.green} fontWeight="700">
                    {userInitials}
                  </Text>
                </Flex>
              </MenuButton>
              <MenuList bg={T.surface} borderColor={T.border} minW="160px" py={1}>
                <MenuItem
                  as={Link}
                  href="/profile"
                  bg="transparent"
                  color={T.text}
                  fontSize="sm"
                  _hover={{ bg: T.activeNavBg }}
                >
                  Profile
                </MenuItem>
                <MenuDivider borderColor={T.border} />
                <MenuItem
                  onClick={() => signOut()}
                  bg="transparent"
                  color={T.muted}
                  fontSize="sm"
                  _hover={{ bg: T.activeNavBg, color: T.text }}
                >
                  Sign out
                </MenuItem>
              </MenuList>
            </Menu>
          </Flex>
        </Flex>

        {/* Page content */}
        <Box flex={1} overflowY="auto">
          {children}
        </Box>
      </Box>

      {/* Create link modal — controlled by top bar button */}
      <CreateLinkModal isOpen={createOpen} onClose={closeCreate} />
    </Box>
  );
};

export default SidebarWithHeader;
