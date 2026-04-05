import { useState, useCallback } from "react";
import { useToast } from "@chakra-ui/react";

interface UsePinLinkOptions {
  onSuccess?: () => void;
}

interface UsePinLinkReturn {
  togglePin: (linkId: string, currentPinned: boolean) => Promise<boolean>;
  isPinning: boolean;
}

export function usePinLink(options: UsePinLinkOptions = {}): UsePinLinkReturn {
  const [isPinning, setIsPinning] = useState(false);
  const toast = useToast();
  const { onSuccess } = options;

  const togglePin = useCallback(
    async (linkId: string, currentPinned: boolean): Promise<boolean> => {
      setIsPinning(true);
      try {
        const response = await fetch(`/api/link/${linkId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pinned: !currentPinned }),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.message || "Failed to update pin");
        }

        toast({
          title: currentPinned ? "Link unpinned" : "Link pinned",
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
        setIsPinning(false);
      }
    },
    [toast, onSuccess],
  );

  return { togglePin, isPinning };
}
