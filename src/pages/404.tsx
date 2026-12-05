import Head from "next/head";
import NextLink from "next/link";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { T } from "@/styles/tokens";
import { focusRing } from "@/styles/interaction";

export default function NotFound() {
  return (
    <>
      <Head>
        <title>Page not found · Pocket Links</title>
      </Head>
      <Flex minH="100vh" bg={T.bg} align="center" justify="center" px={6}>
        <Box textAlign="center" maxW="40ch">
          <Text as="h1" fontSize="xl" fontWeight="700" color={T.text} mb={2}>
            There&rsquo;s nothing here
          </Text>
          <Text fontSize="sm" color={T.muted} mb={6}>
            The page or category may have been renamed or deleted.
          </Text>
          <Button
            as={NextLink}
            href="/"
            size="sm"
            bg={T.accent}
            color={T.onAccent}
            fontWeight="700"
            borderRadius="6px"
            _hover={{ bg: T.accentHover }}
            _focusVisible={focusRing}
          >
            Go to All Links
          </Button>
        </Box>
      </Flex>
    </>
  );
}
