// Where people get the browser extension. Set NEXT_PUBLIC_EXTENSION_URL to the
// Chrome Web Store listing (or another install page) once it is published;
// until then the UI explains the steps without a link.
export const EXTENSION_INSTALL_URL: string | null =
  process.env.NEXT_PUBLIC_EXTENSION_URL || null;
