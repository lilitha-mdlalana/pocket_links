import { Button } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { FiAlertTriangle } from "react-icons/fi";
import EmptyState from "./EmptyState";
import { T } from "@/styles/tokens";
import { focusRing } from "@/styles/interaction";

interface ErrorStateProps {
  title: string;
  children?: React.ReactNode;
}

// One look for "this page couldn't load", with a retry that refetches the page.
export default function ErrorState({ title, children }: ErrorStateProps) {
  const router = useRouter();
  return (
    <EmptyState
      icon={FiAlertTriangle}
      title={title}
      actions={
        <>
          <Button
            size="sm"
            bg={T.surfaceHover}
            color={T.text}
            border="1px solid"
            borderColor={T.controlBorder}
            borderRadius="6px"
            _hover={{ bg: T.borderHover }}
            _focusVisible={focusRing}
            onClick={() => router.replace(router.asPath)}
          >
            Try again
          </Button>
          {router.pathname !== "/" && (
            <Button
              size="sm"
              variant="ghost"
              color={T.muted}
              borderRadius="6px"
              _hover={{ color: T.text, bg: T.surfaceHover }}
              _focusVisible={focusRing}
              onClick={() => router.push("/")}
            >
              Go to All Links
            </Button>
          )}
        </>
      }
    >
      {children ?? "Check your connection and try again. If it keeps happening, the server may be down for a moment."}
    </EmptyState>
  );
}
