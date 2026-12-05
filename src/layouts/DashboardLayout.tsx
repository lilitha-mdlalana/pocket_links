import { ReactNode, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import SidebarWithHeader from "../components/Sidebar/Sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

// Middleware already keeps signed-out visitors off dashboard routes, and pages pass
// the server session down, so render straight away instead of covering the
// server-rendered content with a spinner. If the session ends while the page is
// open, send the visitor to the landing page.
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/landing");
  }, [status, router]);

  return <SidebarWithHeader>{children}</SidebarWithHeader>;
}
