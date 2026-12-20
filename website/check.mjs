import { readFileSync, existsSync, statSync } from "node:fs";
import assert from "node:assert/strict";
import { locales, paths } from "./src/content.js";
import { topics, library } from "./src/help/index.js";
import { groups } from "./src/help/search.js";
assert.deepEqual(groups.flat().sort(), Object.keys(topics).sort());
for (const [key, topic] of Object.entries(topics)) {
  assert(paths.includes("help/" + topic.slug), key);
  for (const next of topic.next) assert(topics[next], next);
  for (const { lang } of locales)
    assert(library[lang][key]?.title, lang + " " + key);
}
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

// Crawl each language from its homepage, excluding alternate-language links.
for (const { prefix } of locales) {
  const pending = new Set([prefix]);
  const expected = new Set(paths.map((p) => prefix + (p ? p + "/" : "")));
  for (const path of pending) {
    const html = readFileSync("dist/" + path + "index.html", "utf8");
    for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const dest = new URL(href, origin + path);
      const next = dest.pathname.slice(1);
      if (dest.origin + "/" === origin && expected.has(next)) pending.add(next);
    }
    const relative = path.slice(prefix.length);
    if (!/^(help|tools)\//.test(relative)) continue;
    const data = JSON.parse(
      html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )[1],
    );
    const [page, trail] = data;
    assert.equal(page.url, origin + path);
    assert.equal(trail.itemListElement.at(-1).item, page.url);
    assert.equal(trail["@type"], "BreadcrumbList");
    if (relative.startsWith("tools/")) {
      assert.equal(
        page["@type"],
        relative === "tools/" ? "CollectionPage" : "WebApplication",
      );
      assert(html.includes('class="knowledge lab"'));
    } else if (relative === "help/") {
      assert.equal(page["@type"], "CollectionPage");
      assert.equal(
        (html.match(/data-terms=/g) || []).length,
        Object.keys(topics).length,
      );
      for (const slug of paths.filter((p) => p.startsWith("help/")))
        assert(
          html.includes(
            'href="' + (prefix ? "../../" : "../") + prefix + slug + '/"',
          ),
          slug,
        );
    } else {
      assert.equal(page["@type"], "TechArticle");
      assert.equal((html.match(/<li>/g) || []).length, 3);
      assert(page.headline && page.description);
      if (relative === "help/" + topics.diagnose.slug + "/")
        assert.equal((html.match(/class="advice"/g) || []).length, 9);
      if (relative === "help/" + topics.unlock.slug + "/")
        assert.equal((html.match(/<th scope="row"/g) || []).length, 8);
      if (relative === "help/" + topics.logs.slug + "/")
        assert(html.includes("data-device="));
    }
  }
  assert.deepEqual(pending, expected);
}
console.log("All localized pages reachable, help schemas and steps verified");
