import type { FieldDef } from "@/types/collection";

export interface StatCard {
  label: string;
  value: string;
  hint?: string;
}

export function computeStats(
  fields: FieldDef[],
  entries: { data: Record<string, unknown> }[]
): StatCard[] {
  const cards: StatCard[] = [];

  // Always present
  cards.push({ label: "Total entries", value: String(entries.length) });

  if (entries.length === 0) return cards;

  for (const field of fields) {
    // Collect non-empty values for this field across all entries
    const values = entries
      .map((e) => e.data[field.key])
      .filter((v) => v !== undefined && v !== null && v !== "");

    if (values.length === 0) continue;

    switch (field.type) {
      case "text":
      case "select": {
        const counts = new Map<string, number>();
        for (const v of values) {
          const k = String(v);
          counts.set(k, (counts.get(k) ?? 0) + 1);
        }
        // Most common value
        let topVal = "";
        let topCount = 0;
        for (const [k, c] of counts) {
          if (c > topCount) {
            topCount = c;
            topVal = k;
          }
        }
        cards.push({
          label: field.label,
          value: `${counts.size} distinct`,
          hint: `Most: ${topVal} (${topCount})`,
        });
        break;
      }

      case "number": {
        const nums = values.map(Number).filter((n) => !isNaN(n));
        if (nums.length === 0) break;
        const sum = nums.reduce((a, b) => a + b, 0);
        const avg = sum / nums.length;
        cards.push({
          label: field.label,
          value: sum.toLocaleString(),
          hint: `Average: ${avg.toLocaleString(undefined, {
            maximumFractionDigits: 1,
          })}`,
        });
        break;
      }

      case "rating": {
        const nums = values.map(Number).filter((n) => !isNaN(n));
        if (nums.length === 0) break;
        const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
        cards.push({
          label: field.label,
          value: `${avg.toFixed(1)} ★`,
          hint: `${nums.length} rated`,
        });
        break;
      }

      case "date": {
        const dates = values
          .map(String)
          .filter((s) => /^\d{4}-\d{2}-\d{2}/.test(s))
          .sort();
        if (dates.length === 0) break;
        const first = dates[0].slice(0, 7); // YYYY-MM
        const last = dates[dates.length - 1].slice(0, 7);
        cards.push({
          label: field.label,
          value: first === last ? first : `${first} → ${last}`,
          hint: `${dates.length} dated`,
        });
        break;
      }
    }
  }

  return cards;
}