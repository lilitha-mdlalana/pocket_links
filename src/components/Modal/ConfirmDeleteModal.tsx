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
  /** Label of the destructive button. */
  confirmLabel?: string;
}

export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete this link?",
  description = "This cannot be undone.",
  isLoading = false,
  confirmLabel = "Delete",
}: ConfirmDeleteModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose} isCentered>
      <AlertDialogOverlay>
        <AlertDialogContent bg={T.surface} border="1px solid" borderColor={T.border} borderRadius="8px" mx={4}>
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
              color={T.text}
              border="1px solid"
              borderColor={T.controlBorder}
              borderRadius="6px"
              _hover={{ bg: T.surfaceHover }}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              bg={T.dangerFill}
              color="#fff"
              fontWeight="700"
              size="sm"
              borderRadius="6px"
              isLoading={isLoading}
              loadingText={`${confirmLabel}…`}
              _hover={{ bg: T.dangerFillHover }}
              transition="background 0.15s"
            >
              {confirmLabel}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogOverlay>
    </AlertDialog>
  );
}
