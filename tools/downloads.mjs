// Run "cd website && node release.mjs" first to refresh the verified manifest.
import { languages, packages, pathFor } from "../website/src/github.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const read = (file) => readFileSync(file, "utf8");
const { tag, files, bundle } = JSON.parse(read("website/src/release.json"));
assert.match(tag, /^v\d+\.\d+\.\d+$/);
const releases = "https://github.com/maiyulao/NodeUnion/releases";
const base = `${releases}/download/${tag}/`;
const links = { release: `${releases}/tag/${tag}`, sums: base + "SHA256SUMS" };
for (const [key, suffix] of Object.entries(packages)) {
  const name = `NodeUnion-${tag.slice(1)}-${suffix}`;
  const matches = [...files, bundle].filter((f) => f?.name === name);
  assert.equal(matches.length, 1, name);
  assert.equal(matches[0].url, base + name);
  assert.match(matches[0].hash, /^[\da-f]{64}$/);
  links[key] = matches[0].url;
}

function replaceBlock(source, key, value) {
  const start = `<!-- ${key} -->`,
    end = `<!-- /${key} -->`;
  assert.equal(source.split(start).length, 2, start);
  assert.equal(source.split(end).length, 2, end);
  assert(source.indexOf(end) > source.indexOf(start));
  return (
    source.slice(0, source.indexOf(start) + start.length) +
    "\n\n" +
    value +
    "\n\n" +
    source.slice(source.indexOf(end))
  );
}

const changes = new Map();
const entries = Object.entries(languages);
const definitions = Object.entries(links)
  .map(([id, url]) => `[${id}]: ${url}`)
  .join("\n");
for (const [code] of entries) {
  const path = pathFor(code);
  const nav = entries
    .map(([other, name]) => {
      const dest = relative(dirname(path), pathFor(other)).replaceAll(
        "\\",
        "/",
      );
      return other === code ? `**${name}**` : `[${name}](${dest})`;
    })
    .join(" · ");
  const old = read(path);
  let doc = replaceBlock(old, "languages", nav);
  doc = replaceBlock(doc, "downloads", definitions).replace(
    /\[v\d+\.\d+\.\d+\]\[release\]/g,
    `[${tag}][release]`,
  );
  assert(doc.includes(`[${tag}][release]`), path);
  for (const id of Object.keys(links))
    assert(doc.includes(`][${id}]`), path + " " + id);
  for (const [, href, src] of doc.matchAll(/\]\(([^)]+)\)|src="([^"]+)"/g)) {
    const url = href || src;
    if (url && !url.startsWith("https://") && !url.startsWith("#"))
      assert(
        existsSync(resolve(dirname(path), url.split("#")[0])),
        path + " " + url,
      );
  }
  if (old !== doc) changes.set(path, doc);
}

// Keep previous pinned links, including the first release whose tag has no "v".
const archive = "docs/downloads.md";
const original = read(archive);
const formats = {
  arm64: "ARM64",
  arm32: "ARMv7",
  x86: "x86_64",
  exe: "EXE",
  zip: "ZIP",
  dmg: "Universal DMG",
  deb: "DEB",
  rpm: "RPM",
  appimage: "AppImage",
  aab: "AAB",
  sums: "SHA-256",
};
const row = (platform, ...ids) =>
  `| ${platform} | ${ids.map((id) => `[${formats[id]}](${links[id]})`).join(" · ")} |`;
const record = [
  `## [${tag}](${links.release})`,
  "",
  "| Platform | Download |",
  "| --- | --- |",
  row("Android APK", "arm64", "arm32", "x86"),
  row("Windows x64", "exe", "zip"),
  row("macOS 12+", "dmg"),
  row("Linux x64", "deb", "rpm", "appimage"),
  row("Google Play", "aab"),
  row("Checksums", "sums"),
].join("\n");
const marker = "<!-- releases -->";
assert.equal(original.split(marker).length, 2);
const [intro, history] = original.split(marker);
const older = history
  .trim()
  .split(/\n+(?=## \[)/)
  .filter((block) => block && !block.startsWith(`## [${tag}](`));
const next = intro + marker + "\n\n" + [record, ...older].join("\n\n") + "\n";
if (next !== original) changes.set(archive, next);

if (process.argv.includes("--check")) {
  assert(!changes.size, "Stale downloads in " + [...changes.keys()].join(", "));
} else {
  for (const [path, doc] of changes) writeFileSync(path, doc);
}
console.log(
  `${tag} · ${entries.length} languages · ${Object.keys(packages).length} packages · ${changes.size} changed files`,
);
