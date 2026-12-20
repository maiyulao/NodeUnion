import { listEngines } from "./node-lists.js";
import ipaddr from "ipaddr.js";
export function address(s) {
  if (!s || s.includes("%")) return null;
  if (
    ipaddr.IPv4.isValidFourPartDecimal(s) ||
    (s.includes(":") && ipaddr.IPv6.isValid(s))
  )
    return ipaddr.parse(s);
  return null;
}
function hostname(s) {
  return (
    s.length <= 253 &&
    !/^[\d.]+$/.test(s) &&
    s
      .split(".")
      .every((part) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))
  );
}
function bypass([target, port, text]) {
  const host = target.toLowerCase().trim(),
    ip = address(host);
  if (
    !(ip || hostname(host)) ||
    !/^\d{1,5}$/.test(port) ||
    +port < 1 ||
    +port > 65535
  )
    return [["invalid"]];
  const list = text
    .toLowerCase()
    .split(",")
    .map((s) => s.trim());
  function check(go) {
    if (go && (host === "localhost" || ip?.range() === "loopback"))
      return "local";
    let unknown = false;
    for (const [idx, entry] of list.entries()) {
      if (!entry) continue;
      let hit = false;
      if (entry === "*") hit = go || list.length === 1;
      else if (entry.includes("/")) {
        const [base, bits, ...extra] = entry.split("/"),
          net = address(base);
        if (
          extra.length ||
          !net ||
          !/^\d{1,3}$/.test(bits) ||
          +bits > (net.kind() === "ipv4" ? 32 : 128)
        ) {
          unknown = true;
          continue;
        }
        if (!go && +bits === 0) {
          unknown = true;
          continue;
        }
        hit = ip?.kind() === net.kind() && ip.match(net, +bits);
      } else {
        let name = entry;
        const pair = /^(\[[a-f\d:.]+\]|[^:]+):(\d+)$/.exec(entry);
        if (pair) {
          if (!go || pair[2] !== port) continue;
          name = pair[1].replace(/^\[|\]$/g, "");
        }
        const literal = address(name);
        if (literal)
          hit =
            ip?.kind() === literal.kind() &&
            ip.toString() === literal.toString();
        else {
          if (!go && name.startsWith("*.")) continue;
          const suffix = name.replace(/^\*?\./, "");
          if (!hostname(suffix)) {
            unknown = true;
            continue;
          }
          hit =
            !ip &&
            (host.endsWith("." + suffix) ||
              (host === suffix && (!go || suffix === name)));
        }
      }
      if (hit) return idx + 1;
    }
    return unknown ? "unknown" : "proxy";
  }
  return ["curl 8.13.0", "Go 1.22.5"].map((label, i) => {
    const result = check(i);
    return [
      typeof result === "number" ? "direct" : result,
      label + (typeof result === "number" ? " · #" + result : ""),
    ];
  });
}
export function dnsOrigin(enabled, override) {
  return !enabled || override ? "client" : "profile";
}
function dns([source, override, append, already]) {
  const enabled = source === "1",
    origin = dnsOrigin(enabled, override === "1");
  return [
    [origin, "DNS"],
    [
      !enabled
        ? "fallback"
        : already === "1"
          ? "kept"
          : append === "1"
            ? "added"
            : "absent",
      "system://",
    ],
    ...(!enabled && already === "1" ? [["repeat"]] : []),
  ];
}
import { diagnostics } from "./diagnostics.js";
import { qualityChecks } from "./quality.js";
export const engines = {
  ...qualityChecks,
  ...listEngines,
  ...diagnostics,
  "no-proxy-check": bypass,
  "dns-source": dns,
};
function coverage([value, mode, list]) {
  const ip = address(value.trim());
  if (!ip) return [["invalid"]];
  const rows = [],
    nets = [],
    lines = list.split("\n");
  if (lines.length > 64) return [["limit"]];
  for (const [idx, line] of lines.entries()) {
    if (!line.trim()) continue;
    const [base, str, ...extra] = line.trim().split("/"),
      net = address(base),
      n = Number(str),
      num = "#" + (idx + 1);
    if (
      !net ||
      !/^\d{1,3}$/.test(str) ||
      extra.length ||
      n > net.toByteArray().length * 8
    ) {
      rows.push(["invalid", num]);
      continue;
    }
    const bytes = net.toByteArray(),
      bounds = [0, 255].map((fill) =>
        ipaddr.fromByteArray(
          bytes.map((b, i) => {
            const mask = 255 << (8 - Math.max(0, Math.min(8, n - i * 8)));
            return (b & mask) | (fill & ~mask);
          }),
        ),
      );
    const range = bounds[0].toString() + " – " + bounds[1].toString();
    rows.push([
      net.kind() !== ip.kind()
        ? "other"
        : ip.match(net, n)
          ? "inside"
          : "outside",
      num + " · " + range,
    ]);
    if (net.toString() !== bounds[0].toString())
      rows.push(["normalized", num + " → " + bounds[0].toString() + "/" + n]);
    const covered = nets.filter(
      (p) => p.net.kind() === net.kind() && p.net.match(net, Math.min(n, p.n)),
    );
    for (const [key, subset] of [
      ["same", covered.filter((p) => p.n === n)],
      ["parent", covered.filter((p) => p.n < n)],
      ["child", covered.filter((p) => p.n > n)],
    ])
      if (subset.length)
        rows.push([key, num + " → " + subset.map((p) => p.num).join(", ")]);
    nets.push({ net, n, num });
  }
  if (mode === "2") rows.push(["privateMode"]);
  else if (mode === "1" && !nets.some((p) => p.net.kind() === ip.kind()))
    rows.push(["emptyRoute"]);
  return rows.length ? rows : [["invalid"]];
}
function ipv6([device, enabled, override, kernel, dnsFlag, vpn]) {
  const src = dnsOrigin(enabled === "1", override === "1");
  return [
    [kernel === "1" ? "kernelOn" : "kernelOff", "IPv6"],
    [src, "DNS"],
    [
      dnsFlag === "1" ? "dnsOn" : dnsFlag === "0" ? "dnsOff" : "unknown",
      "AAAA",
    ],
    ...(device === "0"
      ? [[vpn === "1" ? "vpnOn" : "vpnOff", "Android VPN"]]
      : []),
    ["checkPath", "A + AAAA ↔ AAAA"],
  ];
}
Object.assign(engines, { "cidr-coverage": coverage, "ipv6-path": ipv6 });
export function transfer([size, unit, rate, speedUnit, secondsA, secondsB]) {
  const numeric = (x) =>
    /^\d{1,12}(?:[.,]\d{1,6})?$/.test(x.trim())
      ? Number(x.trim().replace(",", "."))
      : NaN;
  const bytes = numeric(size) * [1e9, 2 ** 30, 1e6, 2 ** 20][unit];
  const speed = numeric(rate) * [1e6 / 8, 1e6, 2 ** 20][speedUnit];
  const a = numeric(secondsA),
    b = numeric(secondsB);
  if (
    !(bytes > 0 && speed > 0) ||
    (secondsA.trim() && !(a > 0)) ||
    (secondsB.trim() && !(b > 0))
  )
    return [["invalid"]];
  const duration = bytes / speed;
  const fmt = (n) =>
    n >= 1e12 || n < 0.001
      ? n.toExponential(3)
      : Number(n.toFixed(3)).toString();
  function time(s) {
    if (s < 60) return fmt(s) + " s";
    const total = Math.round(s);
    return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
  }
  const results = [
    ["ideal", time(duration)],
    [
      "speed",
      fmt(speed / 1e6) + " MB/s · " + fmt(speed / 2 ** 20) + " MiB/s",
      speed,
    ],
  ];
  for (const [label, t] of [
    ["runA", a],
    ["runB", b],
  ]) {
    if (t > 0)
      results.push([
        label,
        fmt((bytes * 8) / t / 1e6) +
          " Mbps · " +
          fmt(bytes / t / 1e6) +
          " MB/s",
        bytes / t,
      ]);
  }
  if (a > 0 && b > 0) results.push(["ratio", fmt(a / b) + " ×"]);
  return results;
}
engines["transfer-time"] = transfer;
