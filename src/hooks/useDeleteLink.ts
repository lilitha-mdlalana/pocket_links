import { useState, useCallback } from "react";
import { useToast } from "@chakra-ui/react";

interface UseDeleteLinkOptions {
  onSuccess?: () => void;
}

interface UseDeleteLinkReturn {
  deleteLink: (linkId: string) => Promise<boolean>;
  isDeleting: boolean;
}

export function useDeleteLink(options: UseDeleteLinkOptions = {}): UseDeleteLinkReturn {
  const [isDeleting, setIsDeleting] = useState(false);
  const toast = useToast();
  const { onSuccess } = options;

  const deleteLink = useCallback(
    async (linkId: string): Promise<boolean> => {
      setIsDeleting(true);
      try {
        const response = await fetch(`/api/link/${linkId}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.message || "Failed to delete link");
        }

        toast({
          title: "Link deleted",
          status: "success",
          duration: 2000,
          isClosable: true,
        });
        onSuccess?.();
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Something went wrong";
        toast({
          title: "Error",
          description: message,
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        return false;
      } finally {
        setIsDeleting(false);
      }
    },
    [toast, onSuccess],
  );

  return { deleteLink, isDeleting };
}
