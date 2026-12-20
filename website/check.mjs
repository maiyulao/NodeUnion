import { readFileSync, existsSync, statSync } from "node:fs";
import assert from "node:assert/strict";
import { locales, paths } from "./src/content.js";
const origin = "https://nodeunion.net/";
const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
const titles = new Set();
for (const { lang, prefix } of locales)
  for (const slug of paths) {
    const path = prefix + (slug ? slug + "/" : "");
    const html = readFileSync("dist/" + path + "index.html", "utf8");
    const url = origin + path;
    assert(html.includes('lang="' + lang + '"'), url);
    assert(html.includes('rel="canonical" href="' + url + '"'), url);
    assert(sitemap.includes("<loc>" + url + "</loc>"), url);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
    assert(!html.includes("undefined"), url);
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    for (const alt of [...locales, { lang: "x-default", prefix: "" }]) {
      assert(
        html.includes(
          'hreflang="' +
            alt.lang +
            '" href="' +
            origin +
            alt.prefix +
            (slug ? slug + "/" : "") +
            '"',
        ),
        url,
      );
    }
    for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const dest = new URL(href, url);
      if (dest.origin + "/" !== origin) continue;
      const file =
        "dist" +
        dest.pathname +
        (dest.pathname.endsWith("/") ? "index.html" : "");
      assert(existsSync(file), file);
      if (dest.hash)
        assert(
          readFileSync(file, "utf8").includes(
            'id="' + dest.hash.slice(1) + '"',
          ),
          dest.href,
        );
    }
  }
assert.equal(titles.size, paths.length * locales.length);
assert(statSync("dist/earth.webp").size < 300000);
console.log(titles.size + " unique pages checked");
