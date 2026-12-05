import { Box, Flex, HStack, Text } from "@chakra-ui/react";
import { T, type Tint } from "@/styles/tokens";

interface PageHeaderProps {
  title: string;
  count?: string;
  /** A category's (or Pinned's) tint, shown as a swatch before the title. */
  tint?: Tint;
  /** Controls on the right of the heading: sort, view, clear search. */
  children?: React.ReactNode;
}

// A printed page heading: the title and its count on one baseline, controls to
// the right, and an ink rule underneath.
export default function PageHeader({ title, count, tint, children }: PageHeaderProps) {
  return (
    <Flex
      align={{ base: "flex-start", md: "flex-end" }}
      direction={{ base: "column", md: "row" }}
      gap={{ base: 2, md: 4 }}
      px={{ base: 4, md: 6 }}
      pt={{ base: 5, md: 7 }}
      pb={3}
      borderBottom="1px solid"
      borderColor={T.rule}
    >
      <Flex align="baseline" gap={2.5} minW={0} flexWrap="wrap">
        {tint && (
          <Box
            aria-hidden
            alignSelf="center"
            w="16px"
            h="10px"
            flexShrink={0}
            bg={tint.fill}
            borderRadius="2px 5px 2px 5px"
            transform="skew(-12deg)"
          />
        )}
        <Text as="h1" fontSize={{ base: "22px", md: "26px" }} fontWeight="700" letterSpacing="-0.02em" lineHeight="1.15" color={T.text} noOfLines={2}>
          {title}
        </Text>
        {count && (
          <Text fontSize="sm" color={T.muted} sx={{ fontVariantNumeric: "tabular-nums" }}>
            {count}
          </Text>
        )}
      </Flex>
      {children && (
        <HStack spacing={1} ml={{ md: "auto" }} flexShrink={0} flexWrap="wrap">
          {children}
        </HStack>
      )}
    </Flex>
  );
}
