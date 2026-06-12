"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  addChecklistItem,
  deleteChecklistItem,
  seedChecklistFromEntries,
} from "@/app/actions/checklist";
import type { ChecklistProgress } from "@/lib/checklist";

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
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!matchFieldKey) {
    return (
      <div
        className="rounded-2xl p-5 text-sm bg-white"
        style={{ border: "1px solid var(--border)", color: "var(--muted)" }}
      >
        Pick a text or select field above to start collecting against a checklist.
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
    router.refresh();
  }

  async function handleSeed() {
    setBusy(true);
    await seedChecklistFromEntries({ collectionId });
    setBusy(false);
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
    <div className="rounded-2xl p-5 bg-white" style={{ border: "1px solid var(--border)" }}>
      <div className="flex items-baseline justify-between mb-2">
        <h2 className="font-semibold" style={{ color: "var(--foreground)" }}>
          Checklist
        </h2>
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

      <div className="flex gap-2 mb-2">
        <input
          className="rounded px-2 py-1.5 text-sm flex-1 min-w-0"
          style={{ border: "1px solid var(--border)" }}
          placeholder="Add a target…"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button
          onClick={handleAdd}
          disabled={busy}
          className="text-white rounded px-3 py-1.5 text-sm shrink-0 cursor-pointer disabled:opacity-50"
          style={{ background: "var(--accent)" }}
        >
          Add
        </button>
      </div>
      {error && <p className="text-xs mb-2" style={{ color: "#dc2626" }}>{error}</p>}

      <button
        onClick={handleSeed}
        disabled={busy}
        className="text-xs cursor-pointer mb-4 disabled:opacity-50 hover:underline"
        style={{ color: "var(--accent)" }}
      >
        + Add values from my entries
      </button>

      {items.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          No targets yet. Add some above, or seed from your entries.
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
                className="text-xs shrink-0 cursor-pointer text-gray-400 hover:text-red-600 transition-colors"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {progress.extras > 0 && (
        <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
          {progress.extras} logged value(s) not on this list.
        </p>
      )}
    </div>
  );
}