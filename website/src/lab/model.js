function domain(value) {
  const name = value.toLowerCase().trim().replace(/\.$/, "");
  return name.length <= 253 &&
    name
      .split(".")
      .every((s) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)) &&
    !/^[0-9.]+$/.test(name)
    ? name
    : null;
}
export function simulate(input, source) {
  const host = domain(input);
  if (!host) return null;
  let blocked = false,
    winner = false;
  const rows = [];
  for (const [i, line] of source.split("\n").entries()) {
    const rule = line.trim().replace(/^-\s+/, "");
    if (!rule || rule.startsWith("#")) continue;
    const fields = rule.split(",").map((s) => s.trim());
    const [type, pattern] = fields,
      policy = fields.at(-1);
    let hit = null;
    if (policy && !/[#"'\[\]]/.test(policy)) {
      if (type === "MATCH" && fields.length === 2) hit = true;
      if (
        fields.length === 3 &&
        ["DOMAIN", "DOMAIN-SUFFIX"].includes(type) &&
        domain(pattern)
      ) {
        const target = domain(pattern);
        hit =
          host === target ||
          (type === "DOMAIN-SUFFIX" && host.endsWith("." + target));
      }
    }
    const state = winner
      ? hit
        ? "shadow"
        : "skip"
      : hit === null
        ? "unknown"
        : !hit
          ? "miss"
          : blocked
            ? "uncertain"
            : "win";
    if (hit === null) blocked = true;
    if (hit === true) winner = true;
    rows.push({ line: i + 1, rule, state });
  }
  return rows;
}
const day = 86400000;
export function dateInZone(zone, now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function budget(today, reset, left, rate, reserve) {
  const days = (Date.parse(reset) - Date.parse(today)) / day;
  if (
    !Number.isInteger(days) ||
    days < 0 ||
    ![left, rate, reserve].every(Number.isFinite) ||
    left < 0 ||
    rate < 0 ||
    reserve < 0 ||
    reserve > 100
  )
    return null;
  if (!days) return { days };
  const last =
    left === 0 ? 0 : rate === 0 ? Infinity : Math.ceil(left / rate) - 1;
  return {
    days,
    daily: left / days,
    safe: (left * (100 - reserve)) / 100 / days,
    buffer: (left * reserve) / 100,
    end:
      last < days
        ? new Date(Date.parse(today) + last * day).toISOString().slice(0, 10)
        : null,
  };
}
