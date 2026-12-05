import type { Session } from "next-auth";

// Pages hand the server session to SessionProvider (via pageProps.session) so the
// dashboard renders signed-in on first paint instead of showing a spinner.
// JSON round-trip drops `undefined` fields, which getServerSideProps can't serialise.
export function sessionProp(session: Session | null): Session | null {
  return session ? JSON.parse(JSON.stringify(session)) : null;
}
