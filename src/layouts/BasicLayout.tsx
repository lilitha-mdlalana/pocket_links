import { ReactNode } from "react";
import { Box } from "@chakra-ui/react";
import { T } from "@/styles/tokens";

interface BasicLayoutProps {
  children: ReactNode;
}

export default function BasicLayout({ children }: BasicLayoutProps) {
  return (
    <Box minH="100vh" bg={T.bg}>
      {children}
    </Box>
  );
}
