import type { AppProps } from "next/app";
import { ChakraProvider } from "@chakra-ui/react";
import { SessionProvider } from "next-auth/react";
import { NextComponentType } from "next";

import { Poppins } from "next/font/google";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  subsets: ["latin"],
});

// Extend the Component type to include a Layout property
type ComponentWithLayout = NextComponentType & {
  Layout?: React.ComponentType<{ children: React.ReactNode }>;
};

type AppPropsWithLayout = AppProps & {
  Component: ComponentWithLayout;
};

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  // Use the layout defined at the page level, if available
  const Layout = Component.Layout || (({ children }) => <>{children}</>);

  return (
    <SessionProvider session={pageProps.session}>
      <ChakraProvider>
        <Layout>
          <main className={poppins.className}>
            <Component {...pageProps} />
          </main>
        </Layout>
      </ChakraProvider>
    </SessionProvider>
  );
}
