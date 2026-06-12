// Normalize a value for matching: trim + lowercase.
export function normalizeMatch(v: unknown): string {
  return String(v ?? "").trim().toLowerCase();
}

export interface ChecklistItemProgress {
  id: string;
  label: string;
  matchKey: string;
  done: boolean;
  count: number; // how many entries matched this item
}

export interface ChecklistProgress {
  total: number; // checklist items
  achieved: number; // items with at least one matching entry
  percent: number; // 0–100
  extras: number; // distinct entry values not on the checklist
  items: ChecklistItemProgress[];
}

export function computeChecklistProgress(
  matchFieldKey: string | null,
  entries: { data: Record<string, unknown> }[],
  checklistItems: {
    id: string;
    data: Record<string, unknown>;
    matchKey: string;
  }[]
): ChecklistProgress {
  const base: ChecklistProgress = {
    total: checklistItems.length,
    achieved: 0,
    percent: 0,
    extras: 0,
    items: [],
  };

  if (!matchFieldKey) return base;

  // Count entries by their normalized match-field value
  const entryCounts = new Map<string, number>();
  for (const e of entries) {
    const key = normalizeMatch(e.data[matchFieldKey]);
    if (!key) continue;
    entryCounts.set(key, (entryCounts.get(key) ?? 0) + 1);
  }

  const checklistKeys = new Set(checklistItems.map((c) => c.matchKey));

  const items: ChecklistItemProgress[] = checklistItems.map((c) => {
    const count = entryCounts.get(c.matchKey) ?? 0;
    return {
      id: c.id,
      label: (c.data?.label as string) ?? c.matchKey,
      matchKey: c.matchKey,
      done: count > 0,
      count,
    };
  });

  const achieved = items.filter((i) => i.done).length;
  const total = items.length;
  const percent = total ? Math.round((achieved / total) * 100) : 0;

  // Entries whose value isn't on the checklist (logged "beyond the list")
  let extras = 0;
  for (const key of entryCounts.keys()) {
    if (!checklistKeys.has(key)) extras += 1;
  }

  return { total, achieved, percent, extras, items };
}