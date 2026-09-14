export interface Settings {
  baseUrl: string;
  token: string;
}

export const DEFAULT_BASE_URL = "http://localhost:3000";

export async function getSettings(): Promise<Settings> {
  const stored = await browser.storage.sync.get(["baseUrl", "token"]);
  return {
    baseUrl: (stored.baseUrl as string) || DEFAULT_BASE_URL,
    token: (stored.token as string) || "",
  };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await browser.storage.sync.set({
    baseUrl: settings.baseUrl.replace(/\/+$/, ""),
    token: settings.token.trim(),
  });
}
