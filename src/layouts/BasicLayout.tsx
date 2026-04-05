import { ReactNode } from "react";
import { Box } from "@chakra-ui/react";

interface BasicLayoutProps {
  children: ReactNode;
}

export default function BasicLayout({ children }: BasicLayoutProps) {
  return (
    <Box minH="100vh" bg="gray.50">
      {children}
    </Box>
  );
}
