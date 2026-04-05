import { useState, useCallback } from "react";
import { useToast } from "@chakra-ui/react";

export interface UpdateLinkData {
  title?: string;
  description?: string;
  url?: string;
  categoryId?: string | null;
}

interface UseEditLinkOptions {
  onSuccess?: () => void;
}

interface UseEditLinkReturn {
  updateLink: (linkId: string, data: UpdateLinkData) => Promise<boolean>;
  isUpdating: boolean;
}

export function useEditLink(options: UseEditLinkOptions = {}): UseEditLinkReturn {
  const [isUpdating, setIsUpdating] = useState(false);
  const toast = useToast();
  const { onSuccess } = options;

  const updateLink = useCallback(
    async (linkId: string, data: UpdateLinkData): Promise<boolean> => {
      setIsUpdating(true);
      try {
        const response = await fetch(`/api/link/${linkId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const resData = await response.json().catch(() => ({}));
          throw new Error(resData.message || "Failed to update link");
        }

        toast({
          title: "Link updated",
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
        setIsUpdating(false);
      }
    },
    [toast, onSuccess],
  );

  return { updateLink, isUpdating };
}
