import { Button, HStack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { T } from "@/styles/tokens";
import { focusRing } from "@/styles/interaction";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => Promise<unknown> | void;
}

export default function Pagination({ currentPage, totalPages, onChange }: PaginationProps) {
  const [busy, setBusy] = useState<"prev" | "next" | null>(null);
  if (totalPages <= 1) return null;

  const go = async (dir: "prev" | "next") => {
    setBusy(dir);
    try {
      await onChange(dir === "prev" ? currentPage - 1 : currentPage + 1);
    } finally {
      setBusy(null);
    }
  };

  const style = {
    variant: "ghost",
    size: "sm",
    color: T.text,
    border: "1px solid",
    borderColor: T.controlBorder,
    borderRadius: "6px",
    _hover: { bg: T.surfaceHover },
    _focusVisible: focusRing,
    _disabled: { opacity: 0.4, cursor: "not-allowed" },
  } as const;

  return (
    <HStack as="nav" aria-label="Pages" justify="space-between" px={4} py={4} borderTop="1px solid" borderColor={T.border}>
      <Button
        {...style}
        onClick={() => go("prev")}
        isDisabled={currentPage <= 1 || busy !== null}
        isLoading={busy === "prev"}
      >
        Previous
      </Button>
      <Text fontSize="sm" color={T.muted} aria-live="polite" sx={{ fontVariantNumeric: "tabular-nums" }}>
        Page {currentPage} of {totalPages}
      </Text>
      <Button
        {...style}
        onClick={() => go("next")}
        isDisabled={currentPage >= totalPages || busy !== null}
        isLoading={busy === "next"}
      >
        Next
      </Button>
    </HStack>
  );
}
