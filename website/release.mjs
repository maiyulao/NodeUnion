import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const api = "https://api.github.com/repos/maiyulao/NodeUnion/releases/latest";
const get = (url) =>
  execFileSync(
    "curl",
    ["--fail", "--silent", "--show-error", "--location", "--retry", "3", url],
    { encoding: "utf8" },
  );
const { tag_name: tag, assets } = JSON.parse(get(api));
if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw Error("Unexpected release tag");
const base =
  "https://github.com/maiyulao/NodeUnion/releases/download/" + tag + "/";
const sums = get(base + "SHA256SUMS")
  .trim()
  .split(/\r?\n/);
const files = assets
  .filter((a) => /\.(apk|exe|zip|deb|rpm|AppImage|dmg)$/.test(a.name))
  .map(({ name, size, digest, browser_download_url: url }) => {
    if (
      url !== base + name ||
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
for (const key of [
  "android-arm64-v8a.apk",
  "android-armeabi-v7a.apk",
  "android-x86_64.apk",
  "windows-amd64-setup.exe",
  "windows-amd64.zip",
  "linux-x64.AppImage",
  "linux-x64.deb",
  "linux-x64.rpm",
  "macos-universal-adhoc.dmg",
]) {
  if (!files.some((f) => f.name.endsWith(key))) throw Error("Missing " + key);
}
writeFileSync(
  "src/release.json",
  JSON.stringify({ tag, files }, null, 2) + "\n",
);
