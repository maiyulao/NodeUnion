// Keep static examples and interactive results on the same scale.
export function diagram(rows) {
  const peak = Math.max(
    0,
    ...rows.map(([, , rate, scale]) => scale || rate || 0),
  );
  return rows.map(([key, text, rate, scale, start]) => ({
    key,
    parts: (text || "").split(/( → | ↔ )/),
    width:
      rate && peak
        ? (
            (rate / (start === undefined && scale ? scale : peak)) *
            100
          ).toFixed(3) + "%"
        : undefined,
    left: start && peak ? ((100 * start) / peak).toFixed(3) + "%" : undefined,
  }));
}
