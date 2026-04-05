import Head from "next/head";
import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Stack,
  Text,
  VStack,
  useColorModeValue,
} from "@chakra-ui/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect } from "react";
import Link from "next/link";
import BasicLayout from "@/layouts/BasicLayout";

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
      <Flex minH="100vh" align="center" justify="center">
        <Text>Loading...</Text>
      </Flex>
    );
  }

  if (session) {
    return null; // Will redirect via useEffect
  }

  const bgGradient = useColorModeValue(
    "linear(to-r, purple.400, purple.600)",
    "linear(to-r, purple.600, purple.800)"
  );

  return (
    <>
      <Head>
        <title>PocketLinks - Your Personal Link Manager</title>
        <meta name="description" content="Organize and manage your links efficiently with PocketLinks" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Container maxW="7xl" py={16}>
        <Stack spacing={20}>
          {/* Hero Section */}
          <VStack spacing={8} textAlign="center">
            <VStack spacing={4}>
              <Heading
                fontSize={{ base: "4xl", md: "6xl" }}
                fontWeight="bold"
                bgGradient={bgGradient}
                bgClip="text"
              >
                PocketLinks
              </Heading>
              <Text
                fontSize={{ base: "lg", md: "xl" }}
                color="gray.600"
                maxW="2xl"
              >
                Your personal link manager that helps you organize, tag, and access your favorite links from anywhere.
              </Text>
            </VStack>

            <HStack spacing={4}>
              <Button
                as={Link}
                href="/api/auth/signin"
                size="lg"
                colorScheme="purple"
                px={8}
                py={6}
                fontSize="lg"
                _hover={{
                  transform: "translateY(-2px)",
                  boxShadow: "lg",
                }}
                transition="all 0.2s"
              >
                Get Started
              </Button>
              <Button
                as={Link}
                href="/api/auth/signin"
                size="lg"
                variant="outline"
                colorScheme="purple"
                px={8}
                py={6}
                fontSize="lg"
                _hover={{
                  transform: "translateY(-2px)",
                  boxShadow: "lg",
                }}
                transition="all 0.2s"
              >
                Sign In
              </Button>
            </HStack>
          </VStack>

          {/* Features Section */}
          <VStack spacing={12}>
            <Heading textAlign="center" fontSize="3xl">
              Why Choose PocketLinks?
            </Heading>
            
            <Stack
              direction={{ base: "column", md: "row" }}
              spacing={8}
              justify="center"
            >
              <Box
                p={8}
                bg="white"
                borderRadius="xl"
                boxShadow="md"
                textAlign="center"
                maxW="sm"
                _hover={{
                  transform: "translateY(-4px)",
                  boxShadow: "xl",
                }}
                transition="all 0.3s"
              >
                <Text fontSize="2xl" mb={4}>
                  📂
                </Text>
                <Heading size="md" mb={3}>
                  Organize by Tags
                </Heading>
                <Text color="gray.600">
                  Create custom tags to keep your links neatly organized and easy to find.
                </Text>
              </Box>

              <Box
                p={8}
                bg="white"
                borderRadius="xl"
                boxShadow="md"
                textAlign="center"
                maxW="sm"
                _hover={{
                  transform: "translateY(-4px)",
                  boxShadow: "xl",
                }}
                transition="all 0.3s"
              >
                <Text fontSize="2xl" mb={4}>
                  🔍
                </Text>
                <Heading size="md" mb={3}>
                  Easy Access
                </Heading>
                <Text color="gray.600">
                  Quick search and intuitive navigation to find any link in seconds.
                </Text>
              </Box>

              <Box
                p={8}
                bg="white"
                borderRadius="xl"
                boxShadow="md"
                textAlign="center"
                maxW="sm"
                _hover={{
                  transform: "translateY(-4px)",
                  boxShadow: "xl",
                }}
                transition="all 0.3s"
              >
                <Text fontSize="2xl" mb={4}>
                  📌
                </Text>
                <Heading size="md" mb={3}>
                  Pin Favorites
                </Heading>
                <Text color="gray.600">
                  Pin your most important links for instant access whenever you need them.
                </Text>
              </Box>
            </Stack>
          </VStack>

          {/* CTA Section */}
          <Box
            bg="purple.50"
            py={16}
            px={8}
            borderRadius="2xl"
            textAlign="center"
          >
            <VStack spacing={6}>
              <Heading fontSize="3xl">
                Ready to organize your links?
              </Heading>
              <Text fontSize="xl" color="gray.600" maxW="2xl">
                Join thousands of users who have already simplified their digital life with PocketLinks.
              </Text>
              <Button
                as={Link}
                href="/api/auth/signin"
                size="xl"
                colorScheme="purple"
                px={12}
                py={8}
                fontSize="xl"
                _hover={{
                  transform: "translateY(-2px)",
                  boxShadow: "xl",
                }}
                transition="all 0.2s"
              >
                Start Free Today
              </Button>
            </VStack>
          </Box>
        </Stack>
      </Container>
    </>
  );
}

LandingPage.Layout = BasicLayout;

export default LandingPage;
