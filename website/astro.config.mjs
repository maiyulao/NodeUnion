import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  site: "https://nodeunion.net",
  trailingSlash: "always",
  build: { inlineStylesheets: "always" },
  integrations: [sitemap()],
});
