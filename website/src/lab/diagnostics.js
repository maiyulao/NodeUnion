const invalid = () => [["invalid"]];
const keys = ["upload", "download", "total", "expire"];
function subscription([input]) {
  if (!input.trim() || input.length > 4096 || /:\/\/|@/.test(input))
    return invalid();
  const values = new Map(),
    seen = new Set(),
    warnings = [];
  for (const field of input
    .trim()
    .replace(/^subscription-userinfo:\s*/i, "")
    .split(";")) {
    if (!field.trim()) continue;
    const pair = field.split("=").map((s) => s.trim()),
      [key, raw] = pair;
    if (!keys.includes(key)) return [["fieldsOnly"]];
    if (seen.has(key)) warnings.push(["duplicate", key]);
    seen.add(key);
    if (
      pair.length !== 2 ||
      !/^\+?\d+$/.test(raw) ||
      BigInt(raw) > 9223372036854775807n
    ) {
      warnings.push(["ignored", key]);
      continue;
    }
    values.set(key, BigInt(raw));
  }
  if (!seen.size) return invalid();
  const size = (n) =>
    n.toString() +
    " B · " +
    (Number(n) / 2 ** 30).toLocaleString("en-US", {
      maximumFractionDigits: 4,
    }) +
    " GiB";
  const rows = [];
  for (const k of keys) {
    if (!values.has(k)) rows.push(["missingField", k + " → 0"]);
    else if (k !== "expire") rows.push([k, size(values.get(k))]);
  }
  if (values.has("upload") && values.has("download")) {
    const used = values.get("upload") + values.get("download"),
      total = values.get("total");
    rows.push(["used", size(used)]);
    if (total) {
      rows.push([
        used > total ? "excess" : "remaining",
        size(used > total ? used - total : total - used),
      ]);
      rows.push([
        "share",
        ((Number(used) * 100) / Number(total)).toFixed(2) + "%",
        Math.min(1, Number(used) / Number(total)),
        1,
      ]);
    } else rows.push(["noQuota"]);
  }
  const stamp = values.get("expire");
  if (stamp === 0n) rows.push(["noDate"]);
  if (stamp > 0n) {
    const millis = stamp >= 1000000000000n && stamp < 10000000000000n;
    if (stamp > 253402300799n && !millis) rows.push(["range"]);
    else {
      const date = new Date(Number(stamp) * (millis ? 1 : 1000));
      rows.push([
        millis ? "millis" : "expiry",
        date.toISOString().replace("T", " ").slice(0, 19) + " UTC",
      ]);
      if (typeof window !== "undefined")
        rows.push([
          "localDate",
          date.toLocaleString(document.documentElement.lang),
        ]);
    }
  }
  return [
    ...rows,
    ...warnings.slice(0, 8),
    ...(warnings.length > 8 ? [["more", String(warnings.length - 8)]] : []),
  ];
}
function endpoint([where, bind, port]) {
  if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535) return invalid();
  const dest = (host) => "http://" + host + ":" + Number(port);
  if (where === "5") return [["remote"], ["unknown"]];
  if (bind === "2") return [["listen"], ["unknown"]];
  if (where === "0" || where === "1") {
    const host = where === "0" ? "127.0.0.1" : "10.0.2.2";
    return [
      ["path", host + " → 127.0.0.1:" + Number(port)],
      ["candidate", dest(host)],
      [where === "0" ? "self" : "avd"],
    ];
  }
  const route =
    where === "4"
      ? "LAN → Host"
      : where === "2"
        ? "Docker Desktop → Host"
        : "Bridge → host-gateway";
  if (bind === "0") return [["path", route], ["loopOnly"]];
  if (where === "4")
    return [
      ["path", route],
      ["lan", ":" + Number(port)],
    ];
  return [
    ["path", route],
    [where === "3" ? "gateway" : "desktop"],
    ["candidate", dest("host.docker.internal")],
  ];
}
const stages = ["dns", "connect", "tls", "wait", "body"];
function timing([a, b, mode]) {
  const result = [],
    totals = [];
  for (const [tag, raw] of [
    ["A", a],
    ["B", b],
  ]) {
    if (tag === "B" && !raw.trim()) continue;
    const parts = raw.trim().split(/\s+/);
    if (
      parts.length !== 5 ||
      parts.some((v) => !/^\d{1,7}(?:[.,]\d{1,6})?$/.test(v))
    )
      return invalid();
    const t = parts.map((v) => Math.round(Number(v.replace(",", ".")) * 1e6));
    if (t[4] <= 0 || t[3] > t[4]) return invalid();
    const ms = (n) => Number((n / 1000).toFixed(3)) + " ms";
    totals.push(t[4]);
    if (mode !== "0" || !t[1] || !t[3]) {
      result.push(["aggregate", tag + " · " + ms(t[4])]);
      continue;
    }
    if (t[2] === 0) t[2] = t[1];
    if (t.some((n, i) => i > 0 && n < t[i - 1])) return [["order"]];
    result.push(["duration", tag + " · " + ms(t[4])]);
    for (const [i, n] of t.entries()) {
      const start = t[i - 1] || 0;
      if (i === 2 && n === start) continue;
      result.push([
        stages[i],
        tag + " · " + ms(n - start),
        n - start,
        t[4],
        start,
      ]);
    }
  }
  if (totals.length === 2)
    result.push(["delta", (totals[1] - totals[0]) / 1000 + " ms"]);
  return result;
}
export const diagnostics = {
  "subscription-info": subscription,
  "proxy-address": endpoint,
  "curl-timing": timing,
};
