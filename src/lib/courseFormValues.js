export function normalizeLearningPoints(value) {
  const points = Array.isArray(value) ? value : String(value ?? "").split(/\r?\n/);
  return points.map((point) => String(point ?? "").trim()).filter(Boolean);
}
