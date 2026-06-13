"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createGroup, deleteGroup } from "@/app/actions/groups";

export default function GroupManager({
  groups,
}: {
  groups: { id: string; name: string; depth?: number }[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  async function handleCreate() {
    if (!name.trim()) return;
    await createGroup({ name });
    setName("");
    router.refresh();
  }

  async function handleDelete(groupId: string) {
    if (!confirm("Delete this group? Collections inside will become ungrouped."))
      return;
    await deleteGroup({ groupId });
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="text-sm rounded-lg px-4 py-2 transition-colors cursor-pointer hover:bg-black/5"
        style={{ border: "1px solid var(--border)" }}
      >
        Manage groups
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg p-4 z-20"
          style={{ border: "1px solid var(--border)" }}
        >
          <div className="flex gap-2 mb-3">
            <input
              className="rounded px-2 py-1 text-sm flex-1 min-w-0"
              style={{ border: "1px solid var(--border)" }}
              placeholder="New group name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
            <button
              onClick={handleCreate}
              className="text-white rounded px-3 py-1 text-sm shrink-0 cursor-pointer"
              style={{ background: "var(--accent)" }}
            >
              Add
            </button>
          </div>

          {groups.length === 0 ? (
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              No groups yet.
            </p>
          ) : (
            <ul className="space-y-1">
              {groups.map((g) => (
                <li
                  key={g.id}
                  className="flex items-center justify-between text-sm py-1"
                >
                  <span>
                    {"\u00A0\u00A0".repeat(Math.max(0, (g.depth ?? 1) - 1))}
                    {g.name}
                  </span>
                  <button
                    onClick={() => handleDelete(g.id)}
                    className="text-xs cursor-pointer hover:text-red-600 transition-colors"
                    style={{ color: "var(--muted)" }}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
