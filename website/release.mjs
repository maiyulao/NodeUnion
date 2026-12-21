import { packages as suffixes } from "./src/github.js";
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const api = "https://api.github.com/repos/maiyulao/NodeUnion/releases/latest";
const get = (url) =>
  execFileSync(
    "curl",
    [
      "--fail",
      "--silent",
      "--show-error",
      "--location",
      "--retry",
      "3",
      "--max-time",
      "30",
      url,
    ],
    { encoding: "utf8" },
  );
const { tag_name: tag, assets, draft, prerelease } = JSON.parse(get(api));
if (draft || prerelease) throw Error("Expected a stable release");
if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw Error("Unexpected release tag");
const base =
  "https://github.com/maiyulao/NodeUnion/releases/download/" + tag + "/";
const sums = get(base + "SHA256SUMS")
  .trim()
  .split(/\r?\n/);
const packages = assets
  .filter((a) => /\.(apk|aab|exe|zip|deb|rpm|AppImage|dmg)$/.test(a.name))
  .map(({ name, size, digest, browser_download_url: url }) => {
    if (
      url !== base + name ||
      !Number.isSafeInteger(size) ||
      size <= 0 ||
      !/^NodeUnion-[\w.-]+$/.test(name) ||
      !/^sha256:[a-f0-9]{64}$/.test(digest) ||
      !sums.includes(digest.slice(7) + "  " + name)
    )
      throw Error(name);
    return {
      name,
      url,
      mb: (size / 1048576).toFixed(1),
      hash: digest.slice(7),
    };
  });
function packageFor(suffix) {
  const expected = "NodeUnion-" + tag.slice(1) + "-" + suffix;
  const found = packages.filter((f) => f.name === expected);
  if (found.length !== 1) throw Error("Expected one " + expected);
  return found[0];
}
const { aab, ...installers } = suffixes;
const files = Object.values(installers).map(packageFor);
const bundle = packageFor(aab);
writeFileSync(
  "src/release.json",
  JSON.stringify({ tag, files, bundle }, null, 2) + "\n",
);
