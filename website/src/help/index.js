import { workflows, guides } from "./workflows.js";
import { subjects, articles } from "./phase5.js";
import { cases, lessons } from "./cases.js";
import nodes from "./nodes.js";
import connection from "./connection.js";
import imports from "./imports.js";
import en from "./en.js";
import zh from "./zh.js";
import ja from "./ja.js";
import ru from "./ru.js";
export const library = { en, "zh-CN": zh, ja, ru };
for (const [lang, book] of Object.entries(library))
  Object.assign(
    book,
    imports[lang],
    connection[lang],
    nodes[lang],
    lessons[lang],
    articles[lang],
    guides[lang],
  );
export const topics = {
  ...cases,
  ...subjects,
  ...workflows,
  latency: {
    slug: "latency-test-timeout",
    next: ["exit", "diagnose", "stall"],
  },
  auto: {
    slug: "automatic-node-selection",
    next: ["exit", "routing", "emptyGroup"],
  },
  exit: { slug: "exit-ip-unchanged", next: ["routing", "auto"] },
  unlock: { slug: "media-ai-check-results", next: ["exit", "latency"] },
  usage: {
    slug: "subscription-vs-device-traffic",
    next: ["updates", "duplicate"],
  },
  logs: {
    slug: "export-redact-logs",
    next: ["diagnose", "recovery", "auth", "curlError"],
  },
  diagnose: {
    slug: "connected-no-internet",
    next: ["routing", "dns", "discord", "http3"],
  },
  permission: {
    slug: "android-vpn-permission",
    platform: "android",
    next: ["recovery", "apps"],
  },
  recovery: { slug: "retry-recovery", next: ["core", "permission", "logs"] },
  core: { slug: "restart-core", next: ["recovery", "diagnose", "logs"] },
  offline: {
    slug: "windows-offline-after-exit",
    platform: "windows",
    next: ["recovery", "tun"],
  },
  uwp: {
    slug: "windows-store-loopback",
    platform: "windows",
    next: ["tun", "offline"],
  },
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
  rules: {
    slug: "domain-rules",
    next: ["routing", "updates", "ruleFormat", "override"],
  },
  updates: {
    slug: "subscription-auto-update",
    next: ["backup", "rules", "geo"],
  },
  backup: {
    slug: "backup-restore-webdav",
    next: ["updates", "startup", "dav"],
  },
  dns: { slug: "dns-fake-ip", next: ["tun", "lan", "nodeDns", "localDevices"] },
  startup: {
    slug: "desktop-startup-hotkeys",
    platform: "desktop",
    next: ["tun", "backup"],
  },
  lan: { slug: "lan-proxy", platform: "desktop", next: ["tun", "dns"] },
};
// Connect older entry points to the next diagnostic step.
for (const [key, related] of Object.entries({
  docker: ["buildProxy", "serviceEnv"],
  git: ["brew"],
  tun: ["macService", "stackChoice"],
  dns: ["resolvedTun"],
  tlsProxy: ["chromeTunnel"],
  http3: ["chromeTunnel"],
  curlError: ["tlsProxy", "brew"],
  auto: ["switching"],
  latency: ["switching", "load"],
  lan: ["hotspot"],
  uwp: ["winUpdate"],
  offline: ["winUpdate"],
  discord: ["obs"],
  stall: ["hubDownload"],
  pip: ["hubDownload"],
  wsl: ["buildProxy"],
}))
  topics[key].next = [...topics[key].next, ...related];
export const helpPaths = [
  "help",
  ...Object.values(topics).map((topic) => "help/" + topic.slug),
];
