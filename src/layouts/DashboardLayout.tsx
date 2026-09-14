import { ReactNode, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { Box, Spinner, Text } from "@chakra-ui/react";
import SidebarWithHeader from "../components/Sidebar/Sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/landing");
    }
  }, [status, router]);

  // Show loading state while checking authentication
  if (status === "loading") {
    return (
      <Box minH="100vh" bg="#0b0b0b" display="flex" alignItems="center" justifyContent="center">
        <Spinner size="xl" color="#84cc16" />
      </Box>
    );
  }

  if (status === "unauthenticated") {
    return (
      <Box minH="100vh" bg="#0b0b0b" display="flex" alignItems="center" justifyContent="center">
        <Text color="#6b7280" fontSize="sm">Redirecting…</Text>
      </Box>
    );
  }

  return <SidebarWithHeader>{children}</SidebarWithHeader>;
}
