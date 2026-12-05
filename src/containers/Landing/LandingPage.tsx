import Head from "next/head";
import { Box, Button, Flex, Text, VStack } from "@chakra-ui/react";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { FaGithub } from "react-icons/fa";
import { MdPushPin } from "react-icons/md";
import { FiChevronDown, FiSearch } from "react-icons/fi";
import { EXTENSION_INSTALL_URL } from "@/utils/extension";
import BasicLayout from "@/layouts/BasicLayout";
import { T, TAG_TEXT, TINTS } from "@/styles/tokens";
import { LogoMark, Wordmark } from "@/components/Brand/LogoMark";
import Mark from "@/components/Brand/Mark";
import { focusRing } from "@/styles/interaction";

// Sample data for the illustrations, labelled as such. It mirrors the real
// app: one category per link, pinned titles highlighted, the app's date format,
// and category tints in creation order.
const MOCK_CATS = {
  Frontend: TINTS.pink,
  Learning: TINTS.blue,
  Tools: TINTS.green,
  Reading: TINTS.orange,
} as const;
type MockCat = keyof typeof MOCK_CATS;

const MOCK_LINKS: { title: string; url: string; initials: string; category: MockCat; date: string; pinned?: boolean }[] = [
  { title: "React", url: "react.dev", initials: "Re", category: "Frontend", date: "20 Nov", pinned: true },
  { title: "TypeScript Handbook", url: "typescriptlang.org", initials: "TS", category: "Learning", date: "3 Dec" },
  { title: "Excalidraw", url: "excalidraw.com", initials: "Ex", category: "Tools", date: "28 Oct", pinned: true },
  { title: "Next.js Docs: Data Fetching", url: "nextjs.org", initials: "N", category: "Frontend", date: "2 Nov" },
  { title: "A Complete Guide to CSS Grid", url: "css-tricks.com", initials: "CG", category: "Learning", date: "14 Oct" },
  { title: "Things I Won't Work With", url: "science.org", initials: "Ps", category: "Reading", date: "22 Sept" },
];

function Swatch({ color, scale = 1 }: { color: string; scale?: number }) {
  return (
    <Box
      as="span"
      display="inline-block"
      w={`${14 * scale}px`}
      h={`${8 * scale}px`}
      flexShrink={0}
      bg={color}
      borderRadius="2px 5px 2px 5px"
      transform="skew(-12deg)"
    />
  );
}

function Tag({ name, size = 12 }: { name: MockCat; size?: number }) {
  return (
    <Text
      as="span"
      display="inline-block"
      fontSize={`${size}px`}
      fontWeight="500"
      lineHeight={1.5}
      px={`${Math.round(size * 0.62)}px`}
      bg={MOCK_CATS[name]}
      color={TAG_TEXT}
      borderRadius="3px 7px 3px 7px"
      whiteSpace="nowrap"
    >
      {name}
    </Text>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <Text fontSize="xs" color={T.muted} mt={2.5}>
      {children}
    </Text>
  );
}

function MockRow({ link, compact }: { link: (typeof MOCK_LINKS)[number]; compact?: boolean }) {
  return (
    <Flex align="center" gap={2.5} px={3} py={compact ? "7px" : "8px"} borderBottom="1px solid" borderColor={T.border}>
      <Flex w="20px" h="20px" flexShrink={0} align="center" justify="center" border="1px solid" borderColor={T.border} borderRadius="4px" bg={T.surface}>
        <Text fontSize="7.5px" fontWeight="700" color={T.text}>{link.initials}</Text>
      </Flex>
      <Box flex={1} minW={0}>
        <Text fontSize="10.5px" fontWeight="600" color={T.text} noOfLines={1}>
          {link.pinned ? <Mark>{link.title}</Mark> : link.title}
        </Text>
        <Text fontSize="9px" color={T.muted} noOfLines={1}>{link.url}</Text>
      </Box>
      <Box w="64px" flexShrink={0} display={{ base: "none", sm: "block" }}>
        <Tag name={link.category} size={9} />
      </Box>
      <Text fontSize="9px" color={T.muted} fontFamily="mono" w="40px" textAlign="right" flexShrink={0}>{link.date}</Text>
      <Box w="10px" flexShrink={0} color={T.text}>{link.pinned && <MdPushPin size={10} />}</Box>
    </Flex>
  );
}

function AppMockup() {
  return (
    <Box w="full" maxW="640px" role="img" aria-label="Illustration of the Pocket Links dashboard: a sidebar of categories with coloured tags, and saved links with pinned titles highlighted in yellow.">
      <Box aria-hidden="true" border="1px solid" borderColor={T.borderHover} borderRadius="9px" overflow="hidden" bg={T.bg}>
        <Flex>
          <Box display={{ base: "none", md: "block" }} w="148px" flexShrink={0} bg={T.sidebar} borderRight="1px solid" borderColor={T.border} p={3}>
            <Flex align="center" gap={1.5} mb={4}>
              <LogoMark size={12} />
              <Text fontWeight="700" fontSize="11px" color={T.text} letterSpacing="-0.02em">
                pocket<Text as="span" fontWeight="400" color={T.muted}>links</Text>
              </Text>
            </Flex>
            <Text fontSize="10px" color={T.text} fontWeight="600" py="3px"><Mark>All Links</Mark></Text>
            <Text fontSize="10px" color={T.muted} py="3px">Pinned</Text>
            <Text fontSize="8px" color={T.muted} letterSpacing="0.08em" textTransform="uppercase" mt={3} mb={1.5}>Categories</Text>
            {(Object.keys(MOCK_CATS) as MockCat[]).map((name, i) => (
              <Flex key={name} align="center" gap={2} py="3px">
                <Swatch color={MOCK_CATS[name]} scale={0.8} />
                <Text fontSize="9.5px" color={T.muted}>{name}</Text>
                <Text fontSize="8.5px" color={T.muted} fontFamily="mono" ml="auto">{[6, 5, 4, 3][i]}</Text>
              </Flex>
            ))}
          </Box>
          <Box flex={1} minW={0}>
            <Flex px={3} py={2} gap={2} align="center" borderBottom="1px solid" borderColor={T.border}>
              <Flex flex={1} maxW="200px" align="center" gap={1.5} border="1px solid" borderColor={T.inputBorder} borderRadius="5px" px={2} py="3px" bg={T.surface} color={T.muted}>
                <FiSearch size={8} />
                <Text fontSize="9px">Search links…</Text>
              </Flex>
              <Box ml="auto" bg={T.accent} borderRadius="5px" px={2} py="3px">
                <Text fontSize="9px" color={T.onAccent} fontWeight="700">+ Add link</Text>
              </Box>
            </Flex>
            <Flex align="baseline" gap={1.5} px={3} pt={3} pb={2} borderBottom="1px solid" borderColor={T.rule}>
              <Text fontSize="15px" fontWeight="700" color={T.text} letterSpacing="-0.02em">All Links</Text>
              <Text fontSize="9px" color={T.muted}>18 saved</Text>
            </Flex>
            {MOCK_LINKS.map((link) => (
              <MockRow key={link.title} link={link} />
            ))}
            <Box h={{ base: 0, md: "14px" }} />
          </Box>
        </Flex>
      </Box>
      <Caption>Illustration with sample links</Caption>
    </Box>
  );
}

// A small picture of the extension popup, matching its real fields.
function ExtensionPopupMock() {
  return (
    <Box w="full" maxW="300px" role="img" aria-label="Illustration of the Pocket Links extension popup, with the page address and title filled in.">
      <Box aria-hidden="true" border="1px solid" borderColor={T.borderHover} borderRadius="9px" overflow="hidden" bg={T.surface}>
        <Flex align="center" justify="space-between" px={3} py={2.5} borderBottom="1px solid" borderColor={T.border}>
          <Flex align="center" gap={1.5}>
            <LogoMark size={13} />
            <Text fontWeight="700" fontSize="12px" color={T.text} letterSpacing="-0.02em">
              pocket<Text as="span" fontWeight="400" color={T.muted}>links</Text>
            </Text>
          </Flex>
          <Text fontSize="10px" color={T.muted}>Settings</Text>
        </Flex>
        <Flex direction="column" gap={2} p={3}>
          {[
            ["URL", "react.dev/learn"],
            ["Title", "Quick Start – React"],
            ["Description", "The official React tutorial."],
          ].map(([label, value]) => (
            <Box key={label}>
              <Text fontSize="10px" fontWeight="600" color={T.text} mb="3px">{label}</Text>
              <Box border="1px solid" borderColor={T.inputBorder} borderRadius="5px" px={2} py="5px" bg={T.bg}>
                <Text fontSize="11px" color={T.text}>{value}</Text>
              </Box>
            </Box>
          ))}
          <Box>
            <Text fontSize="10px" fontWeight="600" color={T.text} mb="3px">Category</Text>
            <Flex align="center" justify="space-between" border="1px solid" borderColor={T.inputBorder} borderRadius="5px" px={2} py="5px" bg={T.bg} color={T.muted}>
              <Text fontSize="11px" color={T.text}>Frontend</Text>
              <FiChevronDown size={11} />
            </Flex>
          </Box>
          <Box mt={1} bg={T.accent} borderRadius="5px" py="6px" textAlign="center">
            <Text fontSize="11px" fontWeight="700" color={T.onAccent}>Save</Text>
          </Box>
        </Flex>
      </Box>
      <Caption>Illustration of the extension</Caption>
    </Box>
  );
}

function SearchDemo() {
  const hits = MOCK_LINKS.filter((l) => l.category === "Learning");
  return (
    <Box w="full" maxW="420px" role="img" aria-label="Illustration: searching for “learning” lists the links in the Learning category.">
      <Box aria-hidden="true" border="1px solid" borderColor={T.borderHover} borderRadius="9px" overflow="hidden" bg={T.bg}>
        <Flex align="center" gap={2} px={3} py={2.5} borderBottom="1px solid" borderColor={T.border} bg={T.surface} color={T.text}>
          <FiSearch size={12} />
          <Text fontSize="12px">learning</Text>
        </Flex>
        {hits.map((link) => (
          <MockRow key={link.title} link={link} compact />
        ))}
        <Flex wrap="wrap" gap={1.5} px={3} py={3}>
          {(Object.keys(MOCK_CATS) as MockCat[]).map((name) => (
            <Tag key={name} name={name} size={11} />
          ))}
        </Flex>
      </Box>
      <Caption>Illustration with sample links</Caption>
    </Box>
  );
}

function PinnedDemo() {
  return (
    <Box w="full" maxW="420px" role="img" aria-label="Illustration of the Pinned page: two pinned links with their titles highlighted.">
      <Box aria-hidden="true" border="1px solid" borderColor={T.borderHover} borderRadius="9px" overflow="hidden" bg={T.bg}>
        <Flex align="baseline" gap={2} px={3} pt={3} pb={2} borderBottom="1px solid" borderColor={T.rule}>
          <Box alignSelf="center"><Swatch color={T.mark} scale={0.9} /></Box>
          <Text fontSize="14px" fontWeight="700" color={T.text} letterSpacing="-0.02em">Pinned</Text>
          <Text fontSize="10px" color={T.muted}>2 links</Text>
        </Flex>
        {MOCK_LINKS.filter((l) => l.pinned).map((link) => (
          <MockRow key={link.title} link={link} compact />
        ))}
      </Box>
      <Caption>Illustration with sample links</Caption>
    </Box>
  );
}

// One feature per printed row: heading and text on the left, the picture on
// the right, ink rules between rows.
function FeatureRow({ title, children, picture, flip }: { title: string; children: React.ReactNode; picture: React.ReactNode; flip?: boolean }) {
  return (
    <Flex
      direction={{ base: "column", lg: flip ? "row-reverse" : "row" }}
      gap={{ base: 8, lg: 16 }}
      py={{ base: 10, md: 14 }}
      borderTop="1px solid"
      borderColor={T.rule}
      align={{ lg: "center" }}
    >
      <Box flex="0 0 auto" w={{ lg: "380px" }}>
        <Text as="h2" fontSize={{ base: "26px", md: "32px" }} fontWeight="700" letterSpacing="-0.03em" lineHeight="1.1" color={T.text} mb={4} sx={{ textWrap: "balance" }}>
          {title}
        </Text>
        <Box fontSize="md" color={T.muted} lineHeight="1.65" maxW="44ch" sx={{ textWrap: "pretty" }}>
          {children}
        </Box>
      </Box>
      <Flex flex={1} direction="column" align={{ base: "flex-start", lg: flip ? "flex-start" : "center" }}>
        {picture}
      </Flex>
    </Flex>
  );
}

// Pocket Links signs in with GitHub only, so go straight to GitHub instead of
// NextAuth's provider-picker page. Middleware sends signed-in visitors to "/".
function useGitHubSignIn() {
  const [redirecting, setRedirecting] = useState(false);
  const start = () => {
    setRedirecting(true);
    signIn("github", { callbackUrl: "/" });
  };
  return { start, redirecting };
}

function ContinueWithGitHub() {
  const { start, redirecting } = useGitHubSignIn();
  return (
    <Button
      onClick={start}
      isLoading={redirecting}
      loadingText="Opening GitHub…"
      leftIcon={<FaGithub size={16} />}
      bg={T.accent}
      color={T.onAccent}
      fontWeight="700"
      px={6}
      py={5}
      borderRadius="7px"
      fontSize="sm"
      transition="background 0.15s"
      _hover={{ bg: T.accentHover }}
      _focusVisible={focusRing}
    >
      Continue with GitHub
    </Button>
  );
}

function LandingPage() {
  const nav = useGitHubSignIn();

  return (
    <>
      <Head>
        <title>Pocket Links: save links from any tab</title>
        <meta name="description" content="Save links from any tab, sort them into categories, and find them again in seconds." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Navbar */}
      <Box position="sticky" top={0} zIndex={10} bg={T.bg} borderBottom="1px solid" borderColor={T.border}>
        <Flex maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} py={3} align="center" justify="space-between">
          <Wordmark size={20} fontSize="17px" />
          <Button
            onClick={nav.start}
            isLoading={nav.redirecting}
            variant="ghost"
            size="sm"
            color={T.text}
            border="1px solid"
            borderColor={T.controlBorder}
            borderRadius="7px"
            _hover={{ bg: T.surfaceHover }}
            _focusVisible={focusRing}
            fontSize="sm"
          >
            Sign in
          </Button>
        </Flex>
      </Box>

      {/* Hero */}
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} pt={{ base: 12, md: 20 }} pb={{ base: 14, md: 20 }}>
        <Flex direction={{ base: "column", lg: "row" }} gap={{ base: 12, lg: 14 }} align={{ lg: "center" }}>
          <Box flex="0 0 auto" w={{ lg: "460px" }}>
            <Text as="h1" fontSize={{ base: "44px", md: "64px" }} fontWeight="700" lineHeight="1.04" letterSpacing="-0.04em" color={T.text} mb={6}>
              Save links.
              <br />
              <Mark draw mx="-0.12em" px="0.12em">Stay organised.</Mark>
            </Text>
            <Text fontSize={{ base: "md", md: "lg" }} color={T.muted} lineHeight="1.6" maxW="40ch" mb={8} sx={{ textWrap: "pretty" }}>
              Save pages from any tab, sort them into categories, and pin the ones you keep coming back to.
            </Text>
            <ContinueWithGitHub />
            <Text fontSize="xs" color={T.muted} mt={3} maxW="44ch">
              Free. Sign in with GitHub; we only read your name, email and avatar.
            </Text>
          </Box>
          <Flex flex={1} justify="center">
            <AppMockup />
          </Flex>
        </Flex>
      </Box>

      {/* Features */}
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }}>
        <FeatureRow title="Save from any tab" picture={<ExtensionPopupMock />}>
          <Text>
            The Chrome extension fills in the page&rsquo;s address and title for you. Right-click any page or link to save
            it without opening anything. Already saved it? The extension says so and lets you edit it instead.
          </Text>
          {EXTENSION_INSTALL_URL && (
            <Text
              as="a"
              href={EXTENSION_INSTALL_URL}
              target="_blank"
              rel="noopener noreferrer"
              display="inline-block"
              mt={4}
              color={T.text}
              fontWeight="600"
              textDecoration="underline"
              _focusVisible={focusRing}
            >
              Get the extension
            </Text>
          )}
        </FeatureRow>
        <FeatureRow title="Categories and search" picture={<SearchDemo />} flip>
          <Text>
            Give each link a category and it gets its own colour tag. Search titles, URLs, notes and category names from
            one box.
          </Text>
        </FeatureRow>
        <FeatureRow title="Pin what matters" picture={<PinnedDemo />}>
          <Text>
            Pin the links you open most. Their titles stay highlighted in every list, and they wait for you together
            under Pinned.
          </Text>
        </FeatureRow>
      </Box>

      {/* CTA */}
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }}>
        <VStack spacing={5} textAlign="center" py={{ base: 16, md: 24 }} borderTop="1px solid" borderBottom="1px solid" borderColor={T.rule}>
          <Text as="h2" fontSize={{ base: "32px", md: "48px" }} fontWeight="700" letterSpacing="-0.035em" lineHeight="1.08" color={T.text} sx={{ textWrap: "balance" }}>
            Ready to save your first link?
          </Text>
          <Text fontSize="md" color={T.muted} maxW="40ch" sx={{ textWrap: "pretty" }}>
            Free to use, no credit card. Sign in with GitHub and start saving.
          </Text>
          <Box pt={2}>
            <ContinueWithGitHub />
          </Box>
        </VStack>
      </Box>

      {/* Footer */}
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} py={8}>
        <Flex align="center" justify="space-between">
          <Wordmark size={14} fontSize="13px" />
          <Text fontSize="xs" color={T.muted} sx={{ fontVariantNumeric: "tabular-nums" }}>
            {new Date().getFullYear()}
          </Text>
        </Flex>
      </Box>
    </>
  );
}

LandingPage.Layout = BasicLayout;

export default LandingPage;
