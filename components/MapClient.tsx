"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { MapPoint } from "@/types/map";

interface FlatGroup {
  id: string;
  name: string;
  parentId: string | null;
}

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <span style={{ color: "var(--muted)" }}>Loading map…</span>
    </div>
  ),
});

// All descendant group ids (so toggling a parent cascades to its subtree)
function descendantsOf(
  id: string,
  childrenByParent: Map<string, string[]>
): string[] {
  const out: string[] = [];
  const stack = [...(childrenByParent.get(id) ?? [])];
  while (stack.length) {
    const x = stack.pop()!;
    out.push(x);
    for (const c of childrenByParent.get(x) ?? []) stack.push(c);
  }
  return out;
}

const UNGROUPED = "__ungrouped";

export default function MapClient({
  points,
  groups,
}: {
  points: MapPoint[];
  groups: FlatGroup[];
}) {
  const childrenByParent = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const g of groups) {
      if (g.parentId) {
        const arr = m.get(g.parentId) ?? [];
        arr.push(g.id);
        m.set(g.parentId, arr);
      }
    }
    return m;
  }, [groups]);

  // Everything shown by default
  const [shown, setShown] = useState<Set<string>>(
    () => new Set<string>([...groups.map((g) => g.id), UNGROUPED])
  );

  const [panelOpen, setPanelOpen] = useState(true);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  function toggleGroup(id: string) {
    setShown((prev) => {
      const next = new Set(prev);
      const isOn = next.has(id);
      for (const a of [id, ...descendantsOf(id, childrenByParent)]) {
        if (isOn) next.delete(a);
        else next.add(a);
      }
      return next;
    });
  }

  function toggleKey(key: string) {
    setShown((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function showAll() {
    setShown(new Set<string>([...groups.map((g) => g.id), UNGROUPED]));
  }

  function toggleCollapsed(id: string) {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const visiblePoints = useMemo(
    () =>
      points.filter((p) =>
        p.groupId ? shown.has(p.groupId) : shown.has(UNGROUPED)
      ),
    [points, shown]
  );

  const roots = groups.filter((g) => g.parentId === null);

  function renderRow(g: FlatGroup, depth: number) {
    const children = childrenByParent.get(g.id) ?? [];
    const hasChildren = children.length > 0;
    const isCollapsed = collapsedGroups.has(g.id);

    return (
      <div key={g.id}>
        <div
          className="flex items-center gap-1 py-1"
          style={{ paddingLeft: depth * 14 }}
        >
          {hasChildren ? (
            <button
              onClick={() => toggleCollapsed(g.id)}
              className="flex items-center justify-center w-4 h-4 text-xs flex-shrink-0 leading-none"
              style={{ color: "var(--muted)" }}
            >
              {isCollapsed ? "▶" : "▼"}
            </button>
          ) : (
            <span className="w-4 flex-shrink-0" />
          )}
          <label className="flex items-center gap-2 text-sm cursor-pointer flex-1">
            <input
              type="checkbox"
              checked={shown.has(g.id)}
              onChange={() => toggleGroup(g.id)}
            />
            <span style={{ color: "var(--foreground)" }}>{g.name}</span>
          </label>
        </div>
        {!isCollapsed &&
          children.map((cid) => {
            const child = groups.find((x) => x.id === cid)!;
            return renderRow(child, depth + 1);
          })}
      </div>
    );
  }

  return (
    <div className="relative h-full">
      {groups.length > 0 && (
        <div
          className="absolute top-3 right-3 bg-white rounded-xl shadow-lg"
          style={{
            border: "1px solid var(--border)",
            minWidth: 180,
            zIndex: 1000,
          }}
        >
          {/* Panel header — always visible, click to collapse */}
          <div
            className="flex items-center justify-between px-3 py-2 cursor-pointer select-none"
            onClick={() => setPanelOpen((o) => !o)}
          >
            <span
              className="text-xs font-semibold uppercase tracking-wide"
              style={{ color: "var(--muted)" }}
            >
              Filter
            </span>
            <span className="text-xs leading-none" style={{ color: "var(--muted)" }}>
              {panelOpen ? "▲" : "▼"}
            </span>
          </div>

          {/* Collapsible body */}
          {panelOpen && (
            <div
              className="px-3 pb-3 max-h-[60vh] overflow-auto"
              style={{ borderTop: "1px solid var(--border)" }}
            >
              <div className="flex justify-end pt-2 mb-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    showAll();
                  }}
                  className="text-xs cursor-pointer hover:underline"
                  style={{ color: "var(--accent)" }}
                >
                  Show all
                </button>
              </div>

              {roots.map((g) => renderRow(g, 0))}

              {/* Ungrouped */}
              <label className="flex items-center gap-2 py-1 text-sm cursor-pointer mt-1">
                <input
                  type="checkbox"
                  checked={shown.has(UNGROUPED)}
                  onChange={() => toggleKey(UNGROUPED)}
                />
                <span style={{ color: "var(--muted)" }}>Ungrouped</span>
              </label>

              <div
                className="text-xs mt-2 pt-2"
                style={{ color: "var(--muted)", borderTop: "1px solid var(--border)" }}
              >
                {visiblePoints.length} shown
              </div>
            </div>
          )}
        </div>
      )}

      <MapView points={visiblePoints} />
    </div>
  );
}
