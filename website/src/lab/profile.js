import {
  parseDocument,
  LineCounter,
  isMap,
  isSeq,
  isScalar,
  isAlias,
  visit,
} from "yaml";
export function inspectProfile(text) {
  if (!text.trim() || text.length > 32768 || text.split("\n").length > 500)
    return [["limit"]];
  const counter = new LineCounter();
  const doc = parseDocument(text, {
    lineCounter: counter,
    schema: "core",
    customTags: [],
    resolveKnownTags: false,
    prettyErrors: false,
  });
  if (doc.errors.length || doc.warnings.length)
    return [
      [
        "syntax",
        "#" + counter.linePos((doc.errors[0] || doc.warnings[0]).pos[0]).line,
      ],
    ];
  let nodes = 0;
  visit(doc, (_, n, path) => {
    if (++nodes > 2500 || path.length > 24 || isAlias(n) || n?.anchor || n?.tag)
      throw Error("unsupported");
  });
  const at = (n) => "#" + counter.linePos(n.range[0]).line;
  const issues = [],
    links = [],
    defs = new Map(),
    providers = new Map(),
    groups = [];
  const builtin = new Set([
    "DIRECT",
    "REJECT",
    "REJECT-DROP",
    "PASS",
    "COMPATIBLE",
    "GLOBAL",
  ]);
  if (
    !isMap(doc.contents) ||
    !["proxies", "proxy-groups", "proxy-providers"].some((k) => doc.has(k))
  )
    return [["structure"]];
  function name(n) {
    if (!isScalar(n) || typeof n.value !== "string" || !n.value.trim())
      throw Error("name");
    return n.value;
  }
  function define(map, n, group) {
    const key = name(n);
    if (map.has(key))
      issues.push(["duplicate", at(n) + " ↔ " + at(map.get(key).n)]);
    else if (map === defs && builtin.has(key)) issues.push(["reserved", at(n)]);
    else map.set(key, { n, group });
  }
  const remote = doc.get("proxy-providers", true);
  if (remote) {
    if (!isMap(remote)) return [["structure", at(remote)]];
    for (const pair of remote.items) define(providers, pair.key);
  }
  for (const field of ["proxies", "proxy-groups"]) {
    const seq = doc.get(field, true);
    if (!seq) continue;
    if (!isSeq(seq)) return [["structure", at(seq)]];
    for (const obj of seq.items) {
      if (!isMap(obj) || !obj.has("name"))
        return [["structure", obj?.range ? at(obj) : field]];
      const n = obj.get("name", true);
      const group = field === "proxy-groups" ? { n, edges: [], obj } : null;
      define(defs, n, group);
      if (group) groups.push(group);
    }
  }
  for (const g of groups) {
    for (const key of ["proxies", "use"]) {
      const seq = g.obj.get(key, true);
      if (!seq) continue;
      if (!isSeq(seq)) return [["structure", at(seq)]];
      for (const ref of seq.items) {
        const k = name(ref),
          where = at(g.n) + " → " + at(ref);
        if (key === "use") {
          issues.push([
            providers.has(k) ? "dynamic" : "providerMissing",
            where,
          ]);
          continue;
        }
        const target = defs.get(k);
        if (!target && !builtin.has(k)) issues.push(["missing", where]);
        else if (target) {
          links.push(["edge", at(g.n) + " → " + at(target.n)]);
          if (target.group) g.edges.push(target.group);
        }
      }
    }
    if (
      ["include-all", "include-all-proxies", "include-all-providers"].some(
        (k) => g.obj.get(k) === true,
      )
    )
      issues.push(["dynamic", at(g.n)]);
  }
  const done = new Set(),
    stack = [];
  function walk(g) {
    if (done.has(g)) return;
    const pos = stack.indexOf(g);
    if (pos >= 0) {
      issues.push([
        "cycle",
        [...stack.slice(pos), g].map((x) => at(x.n)).join(" → "),
      ]);
      return;
    }
    stack.push(g);
    g.edges.forEach(walk);
    stack.pop();
    done.add(g);
  }
  groups.forEach(walk);
  const rows = issues.length
    ? issues
    : groups.length
      ? [["clean", String(groups.length)]]
      : [["empty"]];
  return rows.concat(links).slice(0, 40);
}
