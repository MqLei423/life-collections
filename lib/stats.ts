import type { FieldDef } from "@/types/collection";
import type { Translate } from "@/lib/i18n";

export interface StatCard {
  label: string;
  value: string;
  hint?: string;
}

export function computeStats(
  t: Translate,
  fields: FieldDef[],
  entries: { data: Record<string, unknown> }[]
): StatCard[] {
  const cards: StatCard[] = [];

  // Always present
  cards.push({ label: t("stats.total"), value: String(entries.length) });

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
          value: t("stats.distinct", { count: counts.size }),
          hint: t("stats.most", { value: topVal, count: topCount }),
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
          hint: t("stats.average", {
            value: avg.toLocaleString(undefined, { maximumFractionDigits: 1 }),
          }),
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
          hint: t("stats.rated", { count: nums.length }),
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
          hint: t("stats.dated", { count: dates.length }),
        });
        break;
      }
    }
  }

  return cards;
}