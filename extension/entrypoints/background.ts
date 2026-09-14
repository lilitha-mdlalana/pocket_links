import { createLink, lookupLink, ApiError } from "@/utils/api";

const MENU_ID = "pocket-links-save";

function flashBadge(text: string, color: string) {
  browser.action.setBadgeBackgroundColor({ color });
  browser.action.setBadgeText({ text });
  setTimeout(() => browser.action.setBadgeText({ text: "" }), 2500);
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(() => {
    browser.contextMenus.create({
      id: MENU_ID,
      title: "Save to Pocket Links",
      contexts: ["page", "link"],
    });
  });

  browser.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId !== MENU_ID) return;

    // Right-click on a link saves that link; otherwise the current page.
    const url = info.linkUrl ?? info.pageUrl;
    if (!url) return;
    const title = info.linkUrl ? url : (tab?.title ?? url);

    try {
      const existing = await lookupLink(url);
      if (existing) {
        // Already saved — open the popup flow via badge hint instead of duplicating.
        flashBadge("DUP", "#f59e0b");
        return;
      }
      await createLink({ url, title, description: "" });
      flashBadge("✓", "#84cc16");
    } catch (e) {
      console.error("Quick save failed:", e);
      flashBadge(e instanceof ApiError && e.status === 401 ? "KEY" : "ERR", "#ef4444");
    }
  });
});
