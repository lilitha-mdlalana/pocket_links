import { defineConfig } from "wxt";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "Pocket Links",
    description: "Save and update links in Pocket Links from any page.",
    permissions: ["tabs", "storage", "contextMenus"],
    // Extension fetches with host permissions are exempt from CORS.
    // Add your custom production domain here if you move off *.vercel.app.
    host_permissions: [
      "http://localhost:3000/*",
      "https://*.vercel.app/*",
    ],
  },
});
