// Mirrors proxyRegion in lib/common/tool_runtime.dart. Order is significant.
const regions = [
  ["🇭🇰", /香港|\bHK\b|Hong Kong/i],
  ["🇹🇼", /台湾|台灣|\bTW\b|Taiwan/i],
  ["🇯🇵", /日本|东京|東京|\bJP\b|Japan/i],
  ["🇸🇬", /新加坡|狮城|\bSG\b|Singapore/i],
  ["🇺🇸", /美国|美國|\bUS\b|United States/i],
  ["🇬🇧", /英国|英國|\bUK\b|United Kingdom/i],
  ["🇩🇪", /德国|德國|\bDE\b|Germany/i],
  ["🇫🇷", /法国|法國|\bFR\b|France/i],
  ["🇰🇷", /韩国|韓國|\bKR\b|Korea/i],
  ["🇨🇦", /加拿大|\bCA\b|Canada/i],
  ["🇦🇺", /澳大利亚|澳洲|\bAU\b|Australia/i],
];
function classify(name) {
  const flag = name.match(/[\u{1F1E6}-\u{1F1FF}]{2}/u);
  if (flag) return [flag[0], "flag"];
  for (const [region, test] of regions)
    if (test.test(name)) return [region, "pattern"];
  return ["🌐", "other"];
}
function names(input) {
  if (
    !input.trim() ||
    input.length > 4096 ||
    /:\/\/|@|(?:password|uuid|token|server|proxies)\s*[:=]/i.test(input)
  )
    return null;
  const lines = input.split(/\r?\n/).filter((s) => s.trim());
  if (lines.length > 100 || lines.some((s) => s.length > 120)) return null;
  return lines;
}
function filter([input, query, index]) {
  const list = names(input);
  if (!list) return [["limit"]];
  const nodes = list.map((name) => ({ name, match: classify(name) }));
  const selected = +index === 0 ? null : regionOptions[+index];
  const active = selected && nodes.some(({ match }) => match[0] === selected);
  const visible = [],
    rows = [];
  nodes.forEach(({ name, match: [region, reason] }, i) => {
    const tag = "#" + (i + 1);
    const label =
      active && selected !== region
        ? "regionMiss"
        : !name.toLowerCase().includes(query.toLowerCase())
          ? "textMiss"
          : reason;
    if (label === reason) visible.push(tag);
    rows.push([label, tag + " · " + name + " → " + region]);
  });
  const head = [["visible", visible.length + " / " + nodes.length]];
  if (selected && !active) head.push(["inactive", selected]);
  for (let i = 0; i < visible.length; i += 8)
    head.push([
      "batch",
      Math.floor(i / 8 + 1) + " · " + visible.slice(i, i + 8).join(", "),
    ]);
  return [...head, ...rows];
}
function count(list) {
  const table = new Map();
  for (const name of list) table.set(name, (table.get(name) || 0) + 1);
  return table;
}
function diff([oldList, newList]) {
  const before = names(oldList),
    after = names(newList);
  if (!before || !after) return [["limit"]];
  const a = count(before),
    b = count(after),
    changes = [],
    duplicates = [];
  let added = 0,
    removed = 0,
    kept = 0;
  const compact = (s) => s.trim().replace(/\s+/g, " ");
  const seen = new Map();
  for (const name of new Set([...before, ...after])) {
    const x = a.get(name) || 0,
      y = b.get(name) || 0;
    kept += Math.min(x, y);
    if (x > 1 || y > 1)
      duplicates.push(["repeat", JSON.stringify(name) + " · " + x + " → " + y]);
    if (x !== y) {
      changes.push([
        x > y ? "removed" : "added",
        JSON.stringify(name) + " × " + Math.abs(x - y),
      ]);
      if (x > y) removed += x - y;
      else added += y - x;
    }
    const normalized = compact(name);
    if (seen.has(normalized))
      duplicates.push([
        "space",
        JSON.stringify(seen.get(normalized)) + " ↔ " + JSON.stringify(name),
      ]);
    else seen.set(normalized, name);
  }
  const result = [
    ["kept", String(kept)],
    ["growth", "+" + added + " / −" + removed],
  ];
  if (!changes.length)
    result.push([
      before.every((name, i) => name === after[i]) ? "identical" : "reordered",
    ]);
  return [...result, ...changes, ...duplicates];
}
export const regionOptions = [
  "All|全部|すべて|Все",
  ...regions.map(([flag]) => flag),
  "🌐",
];
export const listEngines = { "node-filter": filter, "node-diff": diff };
