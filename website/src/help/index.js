import imports from "./imports.js";
import en from "./en.js";
import zh from "./zh.js";
import ja from "./ja.js";
import ru from "./ru.js";
export const library = { en, "zh-CN": zh, ja, ru };
for (const [lang, book] of Object.entries(library))
  Object.assign(book, imports[lang]);
export const topics = {
  formats: { slug: "subscription-url-or-yaml", next: ["gallery", "parse"] },
  gallery: {
    slug: "android-qr-from-gallery",
    platform: "android",
    next: ["formats", "links"],
  },
  links: { slug: "one-click-import", next: ["formats", "duplicate"] },
  duplicate: { slug: "duplicate-subscription", next: ["updates", "rollback"] },
  parse: { slug: "subscription-parse-error", next: ["formats", "rollback"] },
  rollback: { slug: "profile-switch-failed", next: ["backup", "parse"] },
  apps: {
    slug: "android-app-proxy",
    platform: "android",
    next: ["routing", "dns"],
  },
  tun: {
    slug: "system-proxy-vs-tun",
    platform: "desktop",
    next: ["routing", "dns"],
  },
  routing: { slug: "smart-routing-vs-all-traffic", next: ["rules", "tun"] },
  rules: { slug: "domain-rules", next: ["routing", "updates"] },
  updates: { slug: "subscription-auto-update", next: ["backup", "rules"] },
  backup: { slug: "backup-restore-webdav", next: ["updates", "startup"] },
  dns: { slug: "dns-fake-ip", next: ["tun", "lan"] },
  startup: {
    slug: "desktop-startup-hotkeys",
    platform: "desktop",
    next: ["tun", "backup"],
  },
  lan: { slug: "lan-proxy", platform: "desktop", next: ["tun", "dns"] },
};
export const helpPaths = [
  "help",
  ...Object.values(topics).map((topic) => "help/" + topic.slug),
];
