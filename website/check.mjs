import { readFileSync, existsSync, statSync } from "node:fs";
import assert from "node:assert/strict";
import { languages, pathFor } from "./src/github.js";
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
    if (slug === "download") {
      for (const code of Object.keys(languages)) {
        const guide = pathFor(code);
        assert(existsSync("../" + guide), guide);
        const repo = "https://github.com/maiyulao/NodeUnion/blob/main/";
        assert(html.includes('href="' + repo + guide + '"'), url + " " + code);
      }
    }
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

// Guard the local tools against ambiguous rules and calendar edge cases.
import { commands } from "./src/lab/command.js";
import { simulate, budget, dateInZone } from "./src/lab/model.js";
import { toolbox, local } from "./src/lab/catalog.js";
for (const [key, tool] of Object.entries(toolbox)) {
  for (const guide of tool.guides)
    assert(topics[guide] || paths.includes(guide), guide);
  for (const { lang, prefix } of locales) {
    const text = local(lang);
    assert(text(tool.title) && text(tool.summary));
    const html = readFileSync(
      "dist/" + prefix + "tools/" + key + "/index.html",
      "utf8",
    );
    assert(html.includes(text(tool.title)), key);
  }
}
for (const port of ["123", "49152", "7890 && test", "-1234", "2345.5", "07890"])
  assert.equal(commands(port, "unix"), null);
for (const sh of ["ps", "cmd", "unix"]) {
  assert(commands("1024", sh)[3].includes("127.0.0.1:1024"));
  assert(commands("49151", sh)[3].includes("127.0.0.1:49151"));
}
const testRules =
  "DOMAIN-SUFFIX,example.org,Group\nDOMAIN,api.example.org,DIRECT\nMATCH,Other";
assert.deepEqual(
  simulate("API.Example.org.", testRules).map((r) => r.state),
  ["win", "shadow", "shadow"],
);
assert.equal(simulate("badexample.org", testRules)[2].state, "win");
assert.equal(simulate("example.org", testRules)[0].state, "win");
assert.equal(simulate("x.test", "RULE-SET,x,A\nMATCH,B")[1].state, "uncertain");
assert.equal(simulate("https://example.org", testRules), null);
assert.equal(budget("2028-02-28", "2028-03-01", 12, 6, 10).safe, 5.4);
assert.equal(budget("2026-12-20", "2027-01-09", 120, 8, 10).end, "2027-01-03");
assert.equal(budget("2027-01-02", "2027-01-01", 0, 0, 0), null);
assert.equal(budget("2027-01-01", "2027-01-01", 0, 0, 0).days, 0);
assert.equal(budget("2027-01-01", "2027-01-10", 120, 0, 0).end, null);
assert.equal(
  dateInZone("Asia/Tokyo", new Date("2026-12-31T16:00:00Z")),
  "2027-01-01",
);
console.log("Local tool, rule precedence and calendar checks passed");

import { engines } from "./src/lab/checks.js";
import { definitions } from "./src/lab/definitions.js";
import { inspectProfile } from "./src/lab/profile.js";
const proxy = (host, text) =>
  engines["no-proxy-check"]([host, "443", text]).map(([k]) => k);
assert.deepEqual(proxy("example.org", ".example.org"), ["direct", "proxy"]);
assert.deepEqual(proxy("api.example.org", "*.example.org"), [
  "proxy",
  "direct",
]);
assert.deepEqual(proxy("api.example.org", "example.org:443"), [
  "proxy",
  "direct",
]);
assert.deepEqual(proxy("badexample.org", "example.org"), ["proxy", "proxy"]);
assert.deepEqual(proxy("192.0.2.1", "192.0.2.0/24"), ["direct", "direct"]);
assert.deepEqual(proxy("2001:db8::1", "2001:db8::/32"), ["direct", "direct"]);
const fixture = definitions["profile-references"].fields[0][1];
for (const [name, result] of [
  ["Demo", "clean"],
  ["OldName", "missing"],
  ["Work", "cycle"],
]) {
  const report = inspectProfile(fixture.replace("OldName", name));
  assert.equal(report[0][0], result);
  assert(!JSON.stringify(report).includes(name));
}
assert.equal(
  inspectProfile(fixture.replace("name: Work", "name: Demo"))[0][0],
  "duplicate",
);
assert.equal(
  inspectProfile(fixture.replace("proxies: [OldName]", "use: [Remote]"))[0][0],
  "providerMissing",
);
assert.throws(() => inspectProfile("proxies: &list []\nproxy-groups: *list"));
for (let i = 0; i < 16; i++) {
  const v = i.toString(2).padStart(4, "0").split("");
  const [a, b, c, d] = v.map(Number);
  const rows = engines["dns-source"](v);
  assert.equal(rows[0][0], a && !b ? "profile" : "client");
  assert.equal(rows[1][0] === "absent", Boolean(a && !c && !d));
}
for (const [id, d] of Object.entries(definitions)) {
  for (const lang of locales) {
    const t = local(lang.lang);
    for (const key of [d.title, d.summary, d.hint, ...Object.values(d.labels)])
      assert(t(key), id);
  }
}

const coverage = engines["cidr-coverage"];
assert.equal(
  coverage(["192.168.10.42", "0", "192.168.0.0/16\n192.168.10.0/24"]).filter(
    (x) => x[0] === "inside",
  ).length,
  2,
);
assert.equal(
  coverage(["192.168.10.255", "0", "192.168.10.0/24"])[0][0],
  "inside",
);
assert.equal(
  coverage(["192.168.11.0", "0", "192.168.10.0/24"])[0][0],
  "outside",
);
assert.equal(coverage(["::1", "0", "::/0"])[0][0], "inside");
assert.equal(coverage(["::1", "0", "::/128"])[0][0], "outside");
assert.equal(coverage(["::1", "0", "::/129"])[0][0], "invalid");
assert.equal(coverage(["::1", "1", "192.0.2.1/32"]).at(-1)[0], "emptyRoute");
assert.equal(
  engines["ipv6-path"](["1", "1", "0", "1", "1", "0"]).some(
    ([r]) => r === "vpnOff",
  ),
  false,
);

for (const [id, d] of Object.entries(definitions)) {
  const input = d.fields.map((f) => f[1]);
  const rows = engines[id]?.(input) ?? inspectProfile(input[0]);
  assert(
    rows.every(([key]) => d.labels[key]),
    id,
  );
  if (id === "cidr-coverage")
    assert.equal(rows.filter(([key]) => key === "inside").length, 2);
}
const speed = engines["transfer-time"];
assert.equal(speed(["10", "0", "100", "0", "1200", "960"])[0][1], "00:13:20");
assert.equal(speed(["10", "0", "100", "0", "1200", "960"]).at(-1)[1], "1.25 ×");
assert.equal(speed(["1", "1", "1", "2", "", ""])[0][1], "00:17:04");
assert.equal(speed(["0,5", "0", "1", "1", "", ""])[0][1], "00:08:20");
assert.equal(speed(["1", "1", "0", "2", "", ""])[0][0], "invalid");

import { workflows } from "./src/help/workflows.js";
import { subjects } from "./src/help/phase5.js";
for (const { prefix } of locales) {
  const inbound = new Map();
  for (const slug of paths) {
    const source = prefix + (slug ? slug + "/" : "");
    const html = readFileSync("dist/" + source + "index.html", "utf8");
    for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const dest = new URL(href, origin + source);
      if (dest.origin + "/" !== origin || dest.pathname === "/" + source)
        continue;
      if (!inbound.has(dest.pathname)) inbound.set(dest.pathname, new Set());
      inbound.get(dest.pathname).add(source);
    }
  }
  for (const slug of [
    ...Object.keys(definitions).map((k) => "tools/" + k),
    ...Object.values({ ...subjects, ...workflows }).map(
      (t) => "help/" + t.slug,
    ),
  ]) {
    const dest = "/" + prefix + slug + "/";
    assert(
      inbound.get(dest)?.size >= 2,
      "Expected two incoming links to " + dest,
    );
  }
}
console.log("Verified tool and guide internal links and interactive examples");

import { diagram } from "./src/lab/diagram.js";
assert.deepEqual(
  diagram(speed(["10", "0", "100", "0", "1600", "800"]))
    .filter((x) => x.width)
    .map((x) => x.width),
  ["100.000%", "50.000%", "100.000%"],
);
assert(
  diagram(inspectProfile(fixture)).some(
    (x) => x.key === "edge" && x.parts.join("") === "#4 → #6",
  ),
);

const info = engines["subscription-info"],
  addr = engines["proxy-address"],
  timer = engines["curl-timing"];
const sample = (id) => definitions[id].fields.map((f) => f[1]);
const amount = info(sample("subscription-info"));
assert.equal(
  amount.find(([k]) => k === "remaining")[1],
  "100931731456 B · 94 GiB",
);
assert.equal(
  amount.find(([k]) => k === "expiry")[1],
  "2030-01-01 00:00:00 UTC",
);
assert.equal(
  info(["total=1000;total=-1"])
    .find(([k]) => k === "total")[1]
    .split(" ")[0],
  "1000",
);
assert(info(["expire=1893456000000"]).some(([k]) => k === "millis"));
assert(info(["upload=0;download=1;total=0"]).some(([k]) => k === "noQuota"));
assert.equal(info(["https://example.org/"])[0][0], "invalid");
assert.equal(addr(["1", "0", "7890"])[1][1], "http://10.0.2.2:7890");
for (const key of ["2", "3", "4", "5"])
  assert(!addr([key, "0", "7890"]).some(([k]) => k === "candidate"));
assert.equal(addr(["0", "0", "65536"])[0][0], "invalid");
const timing = timer(sample("curl-timing"));
assert.equal(timing.at(-1)[1], "-142 ms");
assert.equal(timing[4][1], "A · 235 ms");
assert.equal(timer(["0.2 0.1 0 0.4 1", "", "0"])[0][0], "order");
assert.equal(timer(["0 0 0 0.4 1", "", "0"])[0][0], "aggregate");
assert.equal(timer(["0 1 2 3 4", "", "1"])[0][0], "aggregate");
assert.equal(
  timer(["0 1 0 3 4", "", "0"]).some(([k]) => k === "tls"),
  false,
);
for (const [id, d] of Object.entries(definitions)) {
  assert(
    d.guides.every((k) => topics[k] || paths.includes(k)),
    id,
  );
  for (const [key] of engines[id]?.(sample(id)) || [])
    assert(d.labels[key], id + " " + key);
}
console.log("Checked subscription fields, host addressing and curl timelines");
const filter = engines["node-filter"],
  compare = engines["node-diff"];
assert.deepEqual(
  filter(sample("node-filter"))
    .filter(([k]) => k === "batch")
    .map((x) => x[1].split("#").length - 1),
  [8, 1],
);
assert.equal(filter(["🇭🇰 Japan 01\nJapan 02", "japan", "1"])[0][1], "1 / 2");
assert.equal(filter(["Tokyo", "", "3"])[1][0], "inactive");
assert.equal(filter(["Japan", "", "0"]).at(-1)[0], "pattern");
assert.equal(filter(["🇯🇵 US 🇭🇰", "", "0"]).at(-1)[1].split(" → ")[1], "🇯🇵");
assert.equal(compare(["A\nB", "B\nA"]).at(-1)[0], "reordered");
assert.equal(compare(["A\nA\nB", "A\nB"])[1][1], "+0 / −1");
assert(compare(["A B", "A  B"]).some(([key]) => key === "space"));
assert.equal(compare(["https://example.org/", "B"])[0][0], "limit");
console.log(
  "Verified filtering, batch size, whitespace, order and duplicate counts",
);

const ping = engines["ping-stability"],
  mtr = engines["mtr-loss"],
  stream = engines["stream-data"];
const stats = (values) => Object.fromEntries(ping([values, "", "0"]));
assert.equal(stats("5 5 5 5 80").variation, "18.75 ms");
assert.equal(stats("0 * 30 34 * *").variation, "4 ms");
assert.equal(stats("0 * 30 34 * *").longest, "2");
assert.equal(stats("0 * 30 34 * *").loss, "50%");
assert.equal(stats("1 * 3").variation, "—");
assert.equal(
  stats(Array.from({ length: 20 }, (_, i) => i + 1).join(" ")).p95,
  "19 ms",
);
assert("noReply" in stats("* timeout *"));
assert("invalid" in stats("10.0.0.1"));
assert("invalid" in stats("1 ".repeat(301)));
assert.equal(mtr(["1 100 0\n2 100 100\n3 100 0", "1"])[0][0], "middle");
assert.equal(mtr(["1 100 8\n2 100 8", "1"])[0][0], "persistent");
assert.equal(mtr(["1 100 100", "1"])[0][0], "uncertain");
assert.equal(mtr(["1 100 0", "0"])[0][0], "uncertain");
assert.equal(mtr(["2 100 5\n1 100 0", "1"])[0][0], "invalid");
const original = sample("stream-data");
assert.equal(Object.fromEntries(stream(original)).hour, "2.772 GB");
assert.equal(Object.fromEntries(stream(original)).need, "166.32 GB");
assert.equal(stream(["1", ...original.slice(1)])[0][1], "36.075 h");
assert.equal(
  stream(["2", "", "160", "3", "20", "166.32", "0", "0", ""])[0][1],
  "6000 kbps",
);
assert.equal(
  stream(["2", "", "160", "3", "20", "1", "0", "0", ""])[0][0],
  "audioOnly",
);
assert.equal(
  stream(["0", "6000", "160", "3", "20", "", "0", "0", "8000"])[1][1],
  "2.772 – 3.672 GB",
);
console.log("Verified gaps, loss patterns, percentiles and stream conversions");

// Same four hosts tested against local Chromium 159, macOS CFNetwork and GLib 2.82.4.
const exceptions = engines["system-proxy-exceptions"];
for (const [engine, exact, wild] of [
  ["0", "1000", "0110"],
  ["1", "1000", "0110"],
  ["2", "1110", "1110"],
]) {
  for (const [rule, expected] of [
    ["example.org", exact],
    ["*.example.org", wild],
    [".example.org", wild],
  ]) {
    const results = [
      "example.org",
      "x.example.org",
      "x.y.example.org",
      "badexample.org",
    ]
      .map((name) =>
        exceptions(["0", engine, name, rule])[0][0] === "match" ? "1" : "0",
      )
      .join("");
    assert.equal(results, expected);
  }
}
assert.equal(
  exceptions(["0", "0", "badexample.org", "*example.org"])[0][0],
  "match",
);
assert.equal(
  exceptions(["0", "1", "badexample.org", "*example.org"])[0][0],
  "unknown",
);
assert.equal(
  exceptions(["1", "0", "example.org", "example.org"])[0][0],
  "unknown",
);
assert.equal(exceptions(["0", "0", "127.0.0.1", "127.*"])[0][0], "domainOnly");
console.log("Verified manual proxy exception models");
