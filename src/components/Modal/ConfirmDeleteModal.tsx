"use client";
import { useRef } from "react";
import {
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  Button,
  Text,
} from "@chakra-ui/react";
import { T } from "@/styles/tokens";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  isLoading?: boolean;
}

export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete this link?",
  description = "This cannot be undone.",
  isLoading = false,
}: ConfirmDeleteModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose} isCentered>
      <AlertDialogOverlay bg="blackAlpha.700" backdropFilter="blur(4px)">
        <AlertDialogContent bg={T.surface} border="1px solid" borderColor={T.border} borderRadius="12px" mx={4}>
          <AlertDialogHeader
            fontSize="sm"
            fontWeight="600"
            color={T.text}
            borderBottom="1px solid"
            borderColor={T.border}
            py={4}
          >
            {title}
          </AlertDialogHeader>

          <AlertDialogBody py={4}>
            <Text fontSize="sm" color={T.muted}>
              {description}
            </Text>
          </AlertDialogBody>

          <AlertDialogFooter borderTop="1px solid" borderColor={T.border} py={3} gap={2}>
            <Button
              ref={cancelRef}
              onClick={onClose}
              variant="ghost"
              size="sm"
              color={T.muted}
              border="1px solid"
              borderColor={T.border}
              borderRadius="6px"
              _hover={{ color: T.text, bg: T.surfaceHover }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              bg={T.danger}
              color="#fff"
              fontWeight="700"
              size="sm"
              borderRadius="6px"
              isLoading={isLoading}
              loadingText="Deleting…"
              _hover={{ bg: "#dc2626" }}
              transition="background 0.15s"
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogOverlay>
    </AlertDialog>
  );
}
