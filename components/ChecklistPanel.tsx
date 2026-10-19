"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  addChecklistItem,
  deleteChecklistItem,
  seedChecklistFromEntries,
} from "@/app/actions/checklist";
import type { ChecklistProgress } from "@/lib/checklist";
import { useT } from "@/lib/i18n/client";

export default function ChecklistPanel({
  collectionId,
  matchFieldKey,
  progress,
}: {
  collectionId: string;
  matchFieldKey: string | null;
  progress: ChecklistProgress;
}) {
  const router = useRouter();
  const t = useT();
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);

  if (!matchFieldKey) {
    return (
      <div
        className="rounded-2xl p-5 text-sm bg-[var(--card)]"
        style={{ border: "1px solid var(--border)", color: "var(--muted)" }}
      >
        {t("checklist.pickField")}
      </div>
    );
  }

  async function handleAdd() {
    if (!label.trim()) return;
    setBusy(true);
    setError("");
    const res = await addChecklistItem({ collectionId, label });
    setBusy(false);
    if (res.error) return setError(res.error);
    setLabel("");
    setActionsOpen(false);
    router.refresh();
  }

  async function handleSeed() {
    setBusy(true);
    await seedChecklistFromEntries({ collectionId });
    setBusy(false);
    setActionsOpen(false);
    router.refresh();
  }

  async function handleDelete(itemId: string) {
    await deleteChecklistItem({ itemId, collectionId });
    router.refresh();
  }

  // Collected (done) first, then alphabetical
  const items = [...progress.items].sort((a, b) => {
    if (a.done !== b.done) return a.done ? -1 : 1;
    return a.label.localeCompare(b.label);
  });

  return (
    <div className="rounded-2xl p-5 bg-[var(--card)]" style={{ border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between mb-2">
        <div className="relative flex items-center gap-1">
          <h2 className="font-semibold" style={{ color: "var(--foreground)" }}>
            {t("checklist.title")}
          </h2>
          <button
            onClick={() => setActionsOpen((open) => !open)}
            className="w-8 h-8 rounded-md cursor-pointer hover:bg-[var(--hover-overlay)] transition-colors flex items-center justify-center text-lg leading-none shrink-0"
            style={{ color: "var(--muted)" }}
            aria-label={t("checklist.showActions")}
            title={t("checklist.actions")}
          >
            ...
          </button>
          {actionsOpen && (
            <div
              className="absolute left-0 top-9 z-10 flex w-64 flex-col items-stretch gap-2 rounded-lg bg-[var(--card)] p-3 shadow-lg"
              style={{ border: "1px solid var(--border)" }}
            >
              <input
                autoFocus
                className="rounded px-2 py-1.5 text-sm"
                style={{ border: "1px solid var(--border)" }}
                placeholder={t("checklist.addPlaceholder")}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              />
              <button
                onClick={handleAdd}
                disabled={busy || !label.trim()}
                className="text-left text-xs rounded px-2 py-1.5 cursor-pointer disabled:opacity-50 hover:bg-[var(--hover-overlay)]"
                style={{ color: "var(--accent)" }}
              >
                {t("checklist.addTarget")}
              </button>
              <button
                onClick={handleSeed}
                disabled={busy}
                className="text-left text-xs rounded px-2 py-1.5 cursor-pointer disabled:opacity-50 hover:bg-[var(--hover-overlay)]"
                style={{ color: "var(--accent)" }}
              >
                {t("checklist.seed")}
              </button>
            </div>
          )}
        </div>
        <span className="text-sm" style={{ color: "var(--muted)" }}>
          {progress.achieved} / {progress.total} · {progress.percent}%
        </span>
      </div>

      <div
        className="h-2 rounded-full overflow-hidden mb-4"
        style={{ background: "var(--border)" }}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${progress.percent}%`, background: "var(--accent)" }}
        />
      </div>

      {error && <p className="text-xs mb-2" style={{ color: "#dc2626" }}>{error}</p>}

      {items.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          {t("checklist.empty")}
        </p>
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li
              key={item.id}
              className="group flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg"
              style={{ background: item.done ? "var(--accent-soft)" : "transparent" }}
            >
              <span className="flex items-center gap-2 text-sm min-w-0">
                <span
                  className="shrink-0"
                  style={{ color: item.done ? "var(--accent)" : "var(--muted)" }}
                >
                  {item.done ? "✓" : "○"}
                </span>
                <span
                  className="truncate"
                  style={{ color: item.done ? "var(--foreground)" : "var(--muted)" }}
                >
                  {item.label}
                </span>
                {item.count > 1 && (
                  <span className="text-xs shrink-0" style={{ color: "var(--muted)" }}>
                    ×{item.count}
                  </span>
                )}
              </span>
              <button
                onClick={() => handleDelete(item.id)}
                className="text-xs shrink-0 cursor-pointer text-[var(--muted)] hover:text-red-600 transition-colors"
              >
                {t("common.remove")}
              </button>
            </li>
          ))}
        </ul>
      )}

      {progress.extras > 0 && (
        <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
          {t("checklist.extras", { count: progress.extras })}
        </p>
      )}
    </div>
  );
}
