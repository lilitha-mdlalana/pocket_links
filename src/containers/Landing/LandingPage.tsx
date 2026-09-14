import Head from "next/head";
import { Box, Button, Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect } from "react";
import Link from "next/link";
import BasicLayout from "@/layouts/BasicLayout";
import { T } from "@/styles/tokens";

const MOCK_LINKS = [
  { initials: "Re", color: "#3b82f6", title: "React", url: "react.dev", desc: "The library for web and native user interfaces.", tag: "docs", date: "20 Apr" },
  { initials: "N", color: "#6366f1", title: "Next.js", url: "nextjs.org", desc: "The React meta-framework everyone loves.", tag: "react", date: "26 Apr" },
  { initials: "TS", color: "#0ea5e9", title: "TypeScript", url: "typescriptlang.org", desc: "JavaScript with syntax for types.", tag: "docs", date: "18 Apr" },
  { initials: "Sp", color: "#22c55e", title: "Spotify", url: "spotify.com", desc: "Music streaming, focus playlists live here.", tag: "life", date: "2 Jun" },
];

function AppMockup() {
  return (
    <Box position="relative" w="full" maxW="680px">
      <Box
        position="absolute"
        top="50%"
        left="50%"
        transform="translate(-50%, -50%)"
        w="70%"
        h="50%"
        bg={T.green}
        opacity={0.05}
        borderRadius="full"
        filter="blur(70px)"
        pointerEvents="none"
      />

      <Box
        position="relative"
        border="1px solid"
        borderColor={T.border}
        borderRadius="12px"
        overflow="hidden"
        bg={T.surface}
        boxShadow="0 30px 70px rgba(0,0,0,0.7), 0 0 0 1px #1f1f1f"
      >
        {/* Browser chrome */}
        <Flex
          align="center"
          px={3}
          py={2}
          bg="#0d0d0d"
          borderBottom="1px solid"
          borderColor={T.border}
          gap={1.5}
        >
          <Box w="8px" h="8px" borderRadius="full" bg="#ff5f57" />
          <Box w="8px" h="8px" borderRadius="full" bg="#febc2e" />
          <Box w="8px" h="8px" borderRadius="full" bg="#28c840" />
          <Box flex={1} mx={2} bg={T.border} borderRadius="4px" px={2} py="2px">
            <Text fontSize="9px" color={T.muted} fontFamily="monospace">
              pocketlinks.app/dashboard
            </Text>
          </Box>
        </Flex>

        {/* App layout */}
        <Flex h="320px">
          {/* Sidebar */}
          <Box
            w="155px"
            flexShrink={0}
            borderRight="1px solid"
            borderColor={T.border}
            bg="#0d0d0d"
            p={2}
          >
            <Flex align="center" gap={1.5} px={1.5} py={2} mb={3}>
              <Box w="15px" h="15px" bg={T.green} borderRadius="4px" flexShrink={0} />
              <Text fontSize="10px" fontWeight="700" color={T.text} letterSpacing="-0.3px">
                pocket
                <Text as="span" color={T.muted} fontWeight="400">links</Text>
              </Text>
            </Flex>

            {[
              { label: "All Links", count: 15, active: true },
              { label: "Pinned", count: 3 },
              { label: "Recent" },
            ].map((item) => (
              <Flex
                key={item.label}
                align="center"
                justify="space-between"
                px={1.5}
                py="4px"
                borderRadius="5px"
                bg={item.active ? T.surface : "transparent"}
                mb="2px"
              >
                <Text
                  fontSize="10px"
                  color={item.active ? T.text : T.muted}
                  fontWeight={item.active ? "600" : "400"}
                >
                  {item.label}
                </Text>
                {item.count && (
                  <Text fontSize="9px" color={T.muted} fontFamily="monospace">
                    {item.count}
                  </Text>
                )}
              </Flex>
            ))}

            <Text
              fontSize="8px"
              color={T.muted}
              px={1.5}
              mt={3}
              mb={1}
              letterSpacing="0.08em"
              textTransform="uppercase"
            >
              Categories
            </Text>
            {[{ name: "Frontend", n: 4 }, { name: "Learning", n: 3 }, { name: "Design", n: 2 }].map((cat) => (
              <Flex key={cat.name} align="center" justify="space-between" px={1.5} py="2px">
                <Text fontSize="9px" color={T.muted}>{cat.name}</Text>
                <Text fontSize="9px" color={T.muted} fontFamily="monospace">{cat.n}</Text>
              </Flex>
            ))}

            <Text
              fontSize="8px"
              color={T.muted}
              px={1.5}
              mt={3}
              mb={1}
              letterSpacing="0.08em"
              textTransform="uppercase"
            >
              Tags
            </Text>
            {[{ name: "react", n: 3 }, { name: "docs", n: 3 }, { name: "design", n: 2 }].map((tag) => (
              <Flex key={tag.name} align="center" justify="space-between" px={1.5} py="2px">
                <Text fontSize="9px" color={T.muted}>#{tag.name}</Text>
                <Text fontSize="9px" color={T.muted} fontFamily="monospace">{tag.n}</Text>
              </Flex>
            ))}
          </Box>

          {/* Main */}
          <Box flex={1} overflow="hidden">
            <Flex
              align="center"
              justify="space-between"
              px={3}
              py={2}
              borderBottom="1px solid"
              borderColor={T.border}
            >
              <Box
                flex={1}
                maxW="200px"
                bg={T.surface}
                border="1px solid"
                borderColor={T.border}
                borderRadius="5px"
                px={2}
                py="3px"
              >
                <Text fontSize="9px" color={T.muted}>search links, tags, domains…</Text>
              </Box>
              <Flex align="center" gap={1.5} ml={2}>
                <Box bg={T.green} borderRadius="4px" px={1.5} py="2px">
                  <Text fontSize="9px" color="#0b0b0b" fontWeight="700">+ Add link</Text>
                </Box>
                <Flex
                  w="20px"
                  h="20px"
                  borderRadius="full"
                  bg={T.greenDim}
                  align="center"
                  justify="center"
                >
                  <Text fontSize="7px" color={T.green} fontWeight="700">LM</Text>
                </Flex>
              </Flex>
            </Flex>

            <Flex align="center" justify="space-between" px={3} pt={2} pb={1}>
              <Flex align="center" gap={1.5}>
                <Text fontSize="11px" fontWeight="700" color={T.text}>All Links</Text>
                <Text fontSize="9px" color={T.muted}>15 saved</Text>
              </Flex>
              <Text fontSize="9px" color={T.muted}>recently added</Text>
            </Flex>

            {MOCK_LINKS.map((link, i) => (
              <Flex
                key={i}
                align="center"
                px={3}
                py="7px"
                borderBottom="1px solid"
                borderColor={T.border}
                gap={2}
                _hover={{ bg: T.surfaceHover }}
              >
                <Flex
                  w="22px"
                  h="22px"
                  borderRadius="5px"
                  bg={link.color}
                  align="center"
                  justify="center"
                  flexShrink={0}
                >
                  <Text fontSize="7px" fontWeight="700" color="white">{link.initials}</Text>
                </Flex>
                <Box flex="0 0 80px" overflow="hidden">
                  <Text fontSize="10px" fontWeight="600" color={T.text} noOfLines={1}>{link.title}</Text>
                  <Text fontSize="8px" color={T.muted} noOfLines={1}>{link.url}</Text>
                </Box>
                <Text fontSize="8px" color={T.muted} noOfLines={1} flex={1} overflow="hidden">
                  {link.desc}
                </Text>
                <Box
                  px="6px"
                  py="2px"
                  bg={T.surface}
                  border="1px solid"
                  borderColor={T.border}
                  borderRadius="4px"
                  flexShrink={0}
                >
                  <Text fontSize="7px" color={T.muted}>{link.tag}</Text>
                </Box>
                <Text fontSize="8px" color={T.muted} fontFamily="monospace" flexShrink={0}>
                  {link.date}
                </Text>
              </Flex>
            ))}
          </Box>
        </Flex>
      </Box>
    </Box>
  );
}

function LandingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <Flex minH="100vh" align="center" justify="center" bg={T.bg}>
        <Text color={T.muted} fontSize="sm" fontFamily="monospace">loading…</Text>
      </Flex>
    );
  }

  if (session) return null;

  return (
    <>
      <Head>
        <title>PocketLinks - Your Personal Link Manager</title>
        <meta name="description" content="Save, tag, and organise your links. Clean. Fast. Yours." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Navbar */}
      <Box
        position="sticky"
        top={0}
        zIndex={10}
        bg={T.bg}
        borderBottom="1px solid"
        borderColor={T.border}
      >
        <Flex
          maxW="1200px"
          mx="auto"
          px={{ base: 4, md: 8 }}
          py={3}
          align="center"
          justify="space-between"
        >
          <Flex align="center" gap={2}>
            <Box w="20px" h="20px" bg={T.green} borderRadius="5px" />
            <Text fontWeight="700" fontSize="md" color={T.text} letterSpacing="-0.5px">
              pocket<Text as="span" color={T.muted} fontWeight="400">links</Text>
            </Text>
          </Flex>
          <HStack spacing={3}>
            <Button
              as={Link}
              href="/api/auth/signin"
              variant="ghost"
              size="sm"
              color={T.muted}
              _hover={{ color: T.text, bg: "transparent" }}
              fontSize="sm"
            >
              Sign in
            </Button>
            <Button
              as={Link}
              href="/api/auth/signin"
              size="sm"
              bg={T.green}
              color="#0b0b0b"
              fontWeight="700"
              fontSize="sm"
              px={4}
              borderRadius="6px"
              _hover={{ bg: "#a3e635" }}
              transition="background 0.15s"
            >
              Get started
            </Button>
          </HStack>
        </Flex>
      </Box>

      {/* Hero */}
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} py={{ base: 16, md: 24 }}>
        <Flex direction={{ base: "column", lg: "row" }} align="center" gap={{ base: 12, lg: 16 }}>
          {/* Text */}
          <VStack align={{ base: "center", lg: "flex-start" }} spacing={6} flex="1" maxW="460px">
            <Text fontSize="xs" color={T.green} fontFamily="monospace" letterSpacing="0.05em">
              {"// your link manager"}
            </Text>
            <Text
              as="h1"
              fontSize={{ base: "4xl", md: "5xl" }}
              fontWeight="700"
              color={T.text}
              lineHeight="1.1"
              letterSpacing="-1.5px"
              textAlign={{ base: "center", lg: "left" }}
            >
              Save links.{" "}
              <Text as="span" color={T.muted}>Stay organised.</Text>
            </Text>
            <Text
              fontSize="md"
              color={T.muted}
              lineHeight="1.6"
              textAlign={{ base: "center", lg: "left" }}
            >
              Tag, search, and pin every link you want to keep, without the clutter.
            </Text>
            <HStack spacing={3} pt={2}>
              <Button
                as={Link}
                href="/api/auth/signin"
                bg={T.green}
                color="#0b0b0b"
                fontWeight="700"
                px={6}
                py={5}
                borderRadius="7px"
                fontSize="sm"
                _hover={{ bg: "#a3e635" }}
                transition="background 0.15s"
              >
                Get started free →
              </Button>
              <Button
                as={Link}
                href="/api/auth/signin"
                variant="ghost"
                color={T.muted}
                px={6}
                py={5}
                borderRadius="7px"
                fontSize="sm"
                border="1px solid"
                borderColor={T.border}
                _hover={{ borderColor: T.borderHover, color: T.text, bg: "transparent" }}
                transition="all 0.15s"
              >
                Sign in
              </Button>
            </HStack>
          </VStack>

          {/* Mockup */}
          <Box flex="1.2" display="flex" justifyContent={{ base: "center", lg: "flex-end" }} w="full">
            <AppMockup />
          </Box>
        </Flex>
      </Box>

      {/* Features */}
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} py={{ base: 12, md: 16 }}>
        <Box borderTop="1px solid" borderColor={T.border} pt={{ base: 12, md: 16 }}>
          <Text
            fontSize="xs"
            color={T.muted}
            fontFamily="monospace"
            letterSpacing="0.08em"
            textTransform="uppercase"
            mb={10}
          >
            features
          </Text>
          <Box
            display="grid"
            gridTemplateColumns={{ base: "1fr", md: "1.4fr 1fr" }}
            gridTemplateRows={{ base: "auto", md: "1fr 1fr" }}
            gap={4}
          >
            <Box
              gridRow={{ md: "1 / 3" }}
              bg={T.surface}
              border="1px solid"
              borderColor={T.border}
              borderRadius="10px"
              p={8}
              display="flex"
              flexDirection="column"
              justifyContent="center"
              transition="border-color 0.15s"
              _hover={{ borderColor: T.borderHover }}
            >
              <Text fontSize="xs" color={T.green} fontFamily="monospace" mb={4}>01</Text>
              <Text fontSize="lg" fontWeight="600" color={T.text} mb={2}>Organize by category</Text>
              <Text fontSize="sm" color={T.muted} lineHeight="1.6" maxW="360px">
                Group every link into a category and filter your whole library in one click.
              </Text>
            </Box>

            <Box
              bg={T.surface}
              border="1px solid"
              borderColor={T.border}
              borderRadius="10px"
              p={6}
              transition="border-color 0.15s"
              _hover={{ borderColor: T.borderHover }}
            >
              <Text fontSize="xs" color={T.green} fontFamily="monospace" mb={4}>02</Text>
              <Text fontSize="sm" fontWeight="600" color={T.text} mb={2}>Instant search</Text>
              <Text fontSize="sm" color={T.muted} lineHeight="1.6">
                Full-text search across titles, URLs, and descriptions.
              </Text>
            </Box>

            <Box
              bg={T.surface}
              border="1px solid"
              borderColor={T.border}
              borderRadius="10px"
              p={6}
              transition="border-color 0.15s"
              _hover={{ borderColor: T.borderHover }}
            >
              <Text fontSize="xs" color={T.green} fontFamily="monospace" mb={4}>03</Text>
              <Text fontSize="sm" fontWeight="600" color={T.text} mb={2}>Pin what matters</Text>
              <Text fontSize="sm" color={T.muted} lineHeight="1.6">
                Keep your most-used links at the top, always one click away.
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* CTA */}
      <Box
        bg={T.surface}
        borderTop="1px solid"
        borderBottom="1px solid"
        borderColor={T.border}
        py={{ base: 16, md: 24 }}
        mt={{ base: 4, md: 8 }}
        position="relative"
        overflow="hidden"
      >
        <Box
          position="absolute"
          inset={0}
          opacity={0.5}
          backgroundImage="radial-gradient(circle, #1f1f1f 1px, transparent 1px)"
          backgroundSize="24px 24px"
          pointerEvents="none"
        />
        <VStack spacing={6} position="relative" zIndex={1} textAlign="center" px={4}>
          <Text
            fontSize={{ base: "3xl", md: "4xl" }}
            fontWeight="700"
            color={T.text}
            letterSpacing="-1px"
          >
            Ready to save your first link?
          </Text>
          <Text fontSize="md" color={T.muted} maxW="380px">
            Free to use. No credit card. Sign in and start saving.
          </Text>
          <Button
            as={Link}
            href="/api/auth/signin"
            bg={T.green}
            color="#0b0b0b"
            fontWeight="700"
            px={8}
            py={6}
            borderRadius="8px"
            fontSize="sm"
            _hover={{ bg: "#a3e635" }}
            transition="background 0.15s"
          >
            Get started free →
          </Button>
        </VStack>
      </Box>

      {/* Footer */}
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} py={6}>
        <Flex align="center" justify="space-between">
          <Flex align="center" gap={1.5}>
            <Box w="14px" h="14px" bg={T.green} borderRadius="3px" />
            <Text fontSize="xs" color={T.muted}>pocketlinks</Text>
          </Flex>
          <Text fontSize="xs" color={T.muted} fontFamily="monospace">
            {new Date().getFullYear()}
          </Text>
        </Flex>
      </Box>
    </>
  );
}

LandingPage.Layout = BasicLayout;

export default LandingPage;
