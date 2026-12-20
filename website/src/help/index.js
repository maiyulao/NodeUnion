import en from "./en.js";
import zh from "./zh.js";
import ja from "./ja.js";
import ru from "./ru.js";
export const library = { en, "zh-CN": zh, ja, ru };
export const topics = {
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
