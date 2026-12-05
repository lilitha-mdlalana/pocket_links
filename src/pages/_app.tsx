import type { AppProps } from "next/app";
import { ChakraProvider } from "@chakra-ui/react";
import { SessionProvider } from "next-auth/react";
import { NextComponentType } from "next";
import { theme } from "@/styles/theme";

// Extend the Component type to include a Layout property
type ComponentWithLayout = NextComponentType & {
  Layout?: React.ComponentType<{ children: React.ReactNode }>;
};

type AppPropsWithLayout = AppProps & {
  Component: ComponentWithLayout;
};

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  // Pages with a Layout get their <main> from it (the dashboard puts it beside
  // the sidebar); bare pages get one here.
  const Layout = Component.Layout || (({ children }) => <main>{children}</main>);

  return (
    <SessionProvider session={pageProps.session}>
      <ChakraProvider
        theme={theme}
        toastOptions={{ defaultOptions: { position: "bottom-right", isClosable: true } }}
      >
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </ChakraProvider>
    </SessionProvider>
  );
}
