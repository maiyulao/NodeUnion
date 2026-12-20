// Keep static examples and interactive results on the same scale.
export function diagram(rows) {
  const peak = Math.max(0, ...rows.map(([, , rate]) => rate || 0));
  return rows.map(([key, text, rate]) => ({
    key,
    parts: (text || "").split(/( → | ↔ )/),
    width: rate && peak ? ((rate / peak) * 100).toFixed(3) + "%" : undefined,
  }));
}
