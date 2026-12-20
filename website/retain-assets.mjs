// Cached HTML may refer to the last deployment's immutable Astro modules.
// Keep two days of distinct bundles, including workers loaded on demand.
import {
  mkdirSync,
  readdirSync,
  copyFileSync,
  rmSync,
  existsSync,
} from "node:fs";
const current = "dist/_astro";
const history = ".asset-history";
const stamp = String(Date.now());
mkdirSync(history + "/" + stamp, { recursive: true });
const modules = (dir) =>
  readdirSync(dir).filter((name) => /^[\w.-]+\.(js|css)$/.test(name));
for (const file of modules(current))
  copyFileSync(current + "/" + file, history + "/" + stamp + "/" + file);
let restored = 0;
for (const version of readdirSync(history)) {
  if (!/^\d+$/.test(version)) continue;
  const dir = history + "/" + version;
  if (+stamp - Number(version) > 48 * 3600000) {
    rmSync(dir, { recursive: true });
    continue;
  }
  for (const file of modules(dir)) {
    if (existsSync(current + "/" + file)) continue;
    copyFileSync(dir + "/" + file, current + "/" + file);
    restored++;
  }
}
console.log("Retained", restored, "previous modules");
