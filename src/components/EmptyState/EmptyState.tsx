import { Flex, Icon, Text, VStack } from "@chakra-ui/react";
import type { IconType } from "react-icons";
import { T } from "@/styles/tokens";

interface EmptyStateProps {
  icon: IconType;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  /** First-use states: an ink tile instead of a quiet one. */
  accent?: boolean;
}

export default function EmptyState({ icon, title, children, actions, accent }: EmptyStateProps) {
  return (
    <VStack spacing={0} py={{ base: 14, md: 20 }} px={6} textAlign="center">
      <Flex
        w="48px"
        h="48px"
        align="center"
        justify="center"
        borderRadius="7px"
        border="1px solid"
        borderColor={accent ? T.accent : T.border}
        bg={accent ? T.accent : T.surface}
        mb={5}
        aria-hidden
      >
        <Icon as={icon} fontSize="18px" color={accent ? T.onAccent : T.muted} />
      </Flex>
      <Text as="h2" fontSize="lg" fontWeight="700" letterSpacing="-0.01em" color={T.text} mb={2} sx={{ textWrap: "balance" }}>
        {title}
      </Text>
      {children && (
        <Text fontSize="sm" color={T.muted} maxW="40ch" lineHeight="1.6" sx={{ textWrap: "pretty" }}>
          {children}
        </Text>
      )}
      {actions && (
        <Flex mt={6} gap={3} direction={{ base: "column", sm: "row" }} align="center">
          {actions}
        </Flex>
      )}
    </VStack>
  );
}
