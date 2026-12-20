// Numeric summaries only. No names, addresses or raw logs are required.
const bad = () => [["invalid"]];
const fmt = (n) => String(Number(n.toFixed(4)));
function parseSeries(input) {
  const parts = input.trim().split(/\s+/);
  if (
    parts.length > 300 ||
    parts.some((x) => !/^(?:\d{1,6}(?:[.,]\d{1,4})?|\*|timeout)$/i.test(x))
  )
    return null;
  return parts.map((v) => (/^\d/.test(v) ? Number(v.replace(",", ".")) : null));
}
function ping([a, b, conditions]) {
  const samples = [parseSeries(a)];
  if (b.trim()) samples.push(parseSeries(b));
  if (samples.includes(null)) return bad();
  const peak = Math.max(1, ...samples.flat().filter((x) => x !== null));
  const rows = [];
  for (const [index, values] of samples.entries()) {
    const tag = index ? "B" : "A",
      n = values.length;
    const ok = values.filter((v) => v !== null).sort((a, b) => a - b),
      count = ok.length;
    let gap = 0,
      longest = 0,
      delta = 0,
      pairs = 0,
      line = "",
      loss = "",
      points = "";
    values.forEach((v, i) => {
      const x = (4 + (392 * i) / Math.max(1, n - 1)).toFixed(2);
      if (v === null) {
        longest = Math.max(longest, ++gap);
        loss += "M" + x + " 6v78";
        return;
      }
      gap = 0;
      const last = values[i - 1],
        linked = last != null;
      if (linked) {
        delta += Math.abs(last - v);
        pairs++;
      }
      const y = (82 - (74 * v) / peak).toFixed(2);
      line += (linked ? "L" : "M") + x + " " + y;
      points += "M" + x + " " + y + "h0.01";
    });
    rows.push(
      [
        "timeline",
        tag + " · 0–" + fmt(peak) + " ms",
        0,
        0,
        0,
        { line, loss, points },
      ],
      ["replies", count + " / " + n],
      ["loss", fmt(((n - count) * 100) / n) + "%"],
      ["longest", String(longest)],
    );
    if (!count) {
      rows.push(["noReply"]);
      continue;
    }
    const ms = (n) => fmt(n) + " ms";
    rows.push(
      ["mean", ms(ok.reduce((s, v) => s + v, 0) / count)],
      [
        "median",
        ms((ok[Math.floor((count - 1) / 2)] + ok[Math.floor(count / 2)]) / 2),
      ],
      ["p95", ms(ok[Math.ceil(0.95 * count) - 1])],
      ["range", ms(ok[0]) + " – " + ms(ok.at(-1))],
      ["variation", pairs ? ms(delta / pairs) : "—"],
    );
    if (count < 20) rows.push(["few"]);
  }
  if (
    samples.length > 1 &&
    (conditions !== "1" || samples[0].length !== samples[1].length)
  )
    rows.push(["compare"]);
  return rows;
}
function mtr([input, confirmed]) {
  const lines = input.trim().split(/\n/);
  if (!input.trim() || lines.length > 64) return bad();
  const hops = [];
  for (const line of lines) {
    const m = line
      .trim()
      .match(/^(\d{1,3})\s+(\d{1,7})\s+(\d{1,3}(?:[.,]\d{1,3})?)%?$/);
    if (!m) return bad();
    const hop = +m[1],
      sent = +m[2],
      loss = Number(m[3].replace(",", "."));
    if (!sent || hop < 1 || hop <= (hops.at(-1)?.hop || 0) || loss > 100)
      return bad();
    hops.push({ hop, sent, loss });
  }
  const end = hops.at(-1);
  const summary =
    confirmed !== "1" || end.loss === 100
      ? "uncertain"
      : !end.loss
        ? hops.some((h) => h.loss)
          ? "middle"
          : "clean"
        : hops.length > 1 && hops.at(-2).loss > 0 && hops.at(-2).loss < 100
          ? "persistent"
          : "endLoss";
  const rows = [[summary]];
  if (hops.some((h) => h.sent < 20)) rows.push(["fewHops"]);
  if (hops.some((h) => h.sent !== end.sent)) rows.push(["unequal"]);
  for (const h of hops)
    rows.push([
      confirmed === "1" && h === end ? "target" : "hop",
      "#" + h.hop + " · " + h.sent + " → " + h.loss + "%",
      h.loss,
      100,
    ]);
  return rows;
}
function number(s) {
  const x = s.trim().replace(",", ".");
  return /^\d{1,9}(?:\.\d{1,4})?$/.test(x) ? Number(x) : NaN;
}
function stream([
  mode,
  video,
  audio,
  hours,
  days,
  quota,
  unit,
  overhead,
  high,
]) {
  const a = number(audio),
    h = number(hours),
    d = number(days),
    o = number(overhead),
    u = unit === "1" ? 2 ** 30 : 1e9,
    q = number(quota) * u;
  const scale = (1000 / 8) * 3600 * (1 + o / 100);
  if (!(
    a >= 0 &&
    o >= 0 &&
    o <= 100 &&
    h > 0 &&
    h <= 24 &&
    d > 0 &&
    Number.isInteger(d) &&
    d <= 366
  ))
    return bad();
  if (mode !== "0" && !(q > 0)) return bad();
  if (mode === "2") {
    const total = q / (h * d * scale);
    if (total <= a) return [["audioOnly"]];
    return [
      ["maxVideo", fmt(Math.floor((total - a) * 100) / 100) + " kbps"],
      ["totalRate", fmt(total) + " kbps"],
      ["period", fmt(h * d) + " h"],
    ];
  }
  const v = number(video),
    upper = high.trim() ? number(high) : v;
  if (!(v > 0 && upper >= v)) return bad();
  const low = (v + a) * scale,
    top = (upper + a) * scale;
  const span = (x, y) => fmt(x) + (x === y ? "" : " – " + fmt(y));
  const size = (f) =>
    span((low * f) / u, (top * f) / u) + (unit === "1" ? " GiB" : " GB");
  if (mode === "1")
    return [
      ["hours", span(q / top, q / low) + " h"],
      ["daily", span(q / top / h, q / low / h)],
      ["need", size(h * d)],
    ];
  return [
    ["minute", span(low / 60 / 1e6, top / 60 / 1e6) + " MB"],
    ["hour", size(1)],
    ["day", size(h)],
    ["need", size(h * d)],
    ["videoShare", fmt((100 * v) / (v + a)) + "%", v / (v + a), 1],
  ];
}
export const qualityChecks = {
  "ping-stability": ping,
  "mtr-loss": mtr,
  "stream-data": stream,
};

// Match only the domain forms covered by the offline resolver fixtures.
// A manual Chromium rule is not equivalent to a native WinHTTP rule.
function domain(host) {
  return (
    host.length <= 253 &&
    host.includes(".") &&
    !host.endsWith(".localhost") &&
    /^[a-z]/.test(host.split(".").at(-1)) &&
    host
      .split(".")
      .every((s) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s))
  );
}
qualityChecks["system-proxy-exceptions"] = ([mode, engine, raw, rules]) => {
  if (mode !== "0" || !["0", "1", "2"].includes(engine))
    return [["unknown"], ["scope"]];
  const host = raw.trim().toLowerCase();
  if (!domain(host)) return [["domainOnly"]];
  const lines = rules
    .toLowerCase()
    .split(/[\n,;]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (lines.length > 80 || !lines.length) return bad();
  const hits = [],
    unsupported = [];
  for (const [index, rule] of lines.entries()) {
    const suffix = rule.replace(/^(?:\*\.|\.|\*)/, "");
    const mark = "#" + (index + 1);
    const loose = rule.startsWith("*") && !rule.startsWith("*.");
    if (!domain(suffix) || (loose && engine !== "0")) {
      unsupported.push(mark);
      continue;
    }
    const child = host.endsWith("." + suffix),
      same = host === suffix;
    const matches = loose
      ? host.endsWith(suffix)
      : engine === "2"
        ? same || child
        : rule === suffix
          ? same
          : child;
    if (matches) hits.push(mark);
  }
  const rows = hits.length
    ? [["match", hits.join(", ")]]
    : unsupported.length
      ? [["unknown"]]
      : [["miss"]];
  if (unsupported.length) rows.push(["unsupported", unsupported.join(", ")]);
  rows.push([engine === "0" ? "chrome" : engine === "1" ? "mac" : "glib"]);
  return rows;
};
