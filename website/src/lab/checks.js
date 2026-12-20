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
export const engines = { "no-proxy-check": bypass, "dns-source": dns };
