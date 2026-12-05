import { Box, Flex, Text } from "@chakra-ui/react";
import { T } from "@/styles/tokens";

// The mark: an ink tile with one highlighter stroke across it.
export function LogoMark({ size = 18 }: { size?: number }) {
  return (
    <Box
      aria-hidden="true"
      w={`${size}px`}
      h={`${size}px`}
      flexShrink={0}
      bg={T.text}
      borderRadius={`${Math.round(size * 0.22)}px`}
      position="relative"
    >
      <Box
        position="absolute"
        left={`${Math.round(size * 0.17)}px`}
        right={`${Math.round(size * 0.17)}px`}
        top="40%"
        h={`${Math.max(3, Math.round(size * 0.28))}px`}
        bg={T.mark}
        borderRadius="1px 3px 1px 3px"
      />
    </Box>
  );
}

// "pocket" in ink, "links" in muted: the logo reads as two words without a gap.
export function Wordmark({ size = 18, fontSize = "15px" }: { size?: number; fontSize?: string }) {
  return (
    <Flex align="center" gap="8px">
      <LogoMark size={size} />
      <Text fontWeight="700" fontSize={fontSize} color={T.text} letterSpacing="-0.02em" lineHeight={1}>
        pocket
        <Text as="span" fontWeight="400" color={T.muted}>
          links
        </Text>
      </Text>
    </Flex>
  );
}
