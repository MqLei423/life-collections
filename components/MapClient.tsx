"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import type { MapPoint } from "@/types/map";
import { useT } from "@/lib/i18n/client";

interface FlatGroup {
  id: string;
  name: string;
  parentId: string | null;
}

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => <MapLoading />,
});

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

function ChevronDown({ size = 12, style }: { size?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" style={style}>
      <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const UNGROUPED = "__ungrouped";
const PANEL_MIN_WIDTH = 190;
const PANEL_ANIM_MS = 300;

function MapLoading() {
  const t = useT();
  return (
    <div className="flex items-center justify-center h-full">
      <span style={{ color: "var(--muted)" }}>{t("map.loading")}</span>
    </div>
  );
}

export default function MapClient({
  points,
  groups,
  focusCollection: initialFocus,
}: {
  points: MapPoint[];
  groups: FlatGroup[];
  focusCollection: { id: string; name: string } | null;
}) {
  const t = useT();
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

  // Every group (and ungrouped) starts visible
  const [shown, setShown] = useState<Set<string>>(
    () => new Set<string>([...groups.map((g) => g.id), UNGROUPED])
  );
  // When set (via /map?collection=), only this collection's points are shown
  const [focus, setFocus] = useState(initialFocus);
  const [panelOpen, setPanelOpen] = useState(initialFocus !== null);
  // Natural width of the panel body, so the panel can animate between
  // its closed width and that width
  const [bodyWidth, setBodyWidth] = useState(PANEL_MIN_WIDTH);
  const bodyRef = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const ro = new ResizeObserver(() => setBodyWidth(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => {
    const parentIds = new Set(groups.filter((g) => g.parentId).map((g) => g.parentId!));
    return new Set(groups.filter((g) => parentIds.has(g.id)).map((g) => g.id));
  });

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

  function clearFocus() {
    setFocus(null);
    window.history.replaceState(null, "", "/map");
  }

  function showAll() {
    clearFocus();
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
        focus
          ? p.collectionId === focus.id
          : p.groupId
            ? shown.has(p.groupId)
            : shown.has(UNGROUPED)
      ),
    [points, shown, focus]
  );

  const roots = groups.filter((g) => g.parentId === null);

  function renderRow(g: FlatGroup, depth: number) {
    const children = childrenByParent.get(g.id) ?? [];
    const hasChildren = children.length > 0;
    const isCollapsed = collapsedGroups.has(g.id);

    return (
      <div key={g.id}>
        <div
          className="flex items-center gap-1 py-0.5"
          style={{ paddingLeft: depth * 12 }}
        >
          {hasChildren ? (
            <button
              onClick={() => toggleCollapsed(g.id)}
              className="flex items-center justify-center w-4 h-5 flex-shrink-0"
              style={{ color: "var(--muted)" }}
            >
              <ChevronDown
                size={10}
                style={{
                  transition: "transform 0.18s ease",
                  transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)",
                }}
              />
            </button>
          ) : (
            <span className="w-4 flex-shrink-0" />
          )}
          <label className="flex items-center gap-2 py-1 text-sm cursor-pointer flex-1 leading-snug">
            <input
              type="checkbox"
              checked={shown.has(g.id)}
              onChange={() => toggleGroup(g.id)}
              style={{ accentColor: "var(--accent)", flexShrink: 0 }}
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
    // isolate keeps Leaflet's internal z-indexes (400+) from rising above the sticky nav
    <div className="relative h-full isolate">
      {(groups.length > 0 || focus) && (
        <div
          className="absolute top-3 right-3 rounded-xl shadow-lg"
          style={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            width: (panelOpen ? bodyWidth : PANEL_MIN_WIDTH) + 2,
            transition: `width ${PANEL_ANIM_MS}ms ease`,
            zIndex: 1000,
          }}
        >
          {/* Header — click to collapse */}
          <div
            className="flex items-center justify-between px-3 py-2.5 cursor-pointer select-none"
            onClick={() => setPanelOpen((o) => !o)}
          >
            <span
              className="font-display text-sm font-semibold"
              style={{ color: "var(--foreground)" }}
            >
              {t("map.filter")}
            </span>
            <ChevronDown
              size={13}
              style={{
                color: "var(--muted)",
                transition: "transform 0.2s ease",
                transform: panelOpen ? "rotate(0deg)" : "rotate(-90deg)",
              }}
            />
          </div>

          {/* Body */}
          <div
            inert={!panelOpen}
            style={{
              display: "grid",
              gridTemplateRows: panelOpen ? "1fr" : "0fr",
              opacity: panelOpen ? 1 : 0,
              transition: `grid-template-rows ${PANEL_ANIM_MS}ms ease, opacity ${PANEL_ANIM_MS}ms ease`,
            }}
          >
            <div className="min-h-0 overflow-hidden">
              <div
                ref={bodyRef}
                className="px-3 pb-3 max-h-[60vh] overflow-auto"
                style={{
                  width: "max-content",
                  minWidth: PANEL_MIN_WIDTH,
                  borderTop: "1px solid var(--border)",
                }}
              >
                <div className="flex justify-end pt-2 mb-0.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      showAll();
                    }}
                    className="nav-link text-xs"
                    style={{ color: "var(--accent)" }}
                  >
                    {t("map.selectAll")}
                  </button>
                </div>

                {focus ? (
                  <>
                    <div className="text-xs mb-1" style={{ color: "var(--muted)" }}>
                      {t("map.onlyCollection")}
                    </div>
                    <label className="flex items-center gap-2 py-1 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked
                        onChange={clearFocus}
                        style={{ accentColor: "var(--accent)", flexShrink: 0 }}
                      />
                      <span style={{ color: "var(--foreground)" }}>{focus.name}</span>
                    </label>
                  </>
                ) : (
                  <>
                    {roots.map((g) => renderRow(g, 0))}

                    <label
                      className="flex items-center gap-2 py-1 text-sm cursor-pointer mt-0.5"
                    >
                      <input
                        type="checkbox"
                        checked={shown.has(UNGROUPED)}
                        onChange={() => toggleKey(UNGROUPED)}
                        style={{ accentColor: "var(--accent)", flexShrink: 0 }}
                      />
                      <span style={{ color: "var(--muted)" }}>{t("common.ungrouped")}</span>
                    </label>
                  </>
                )}

                <div
                  className="text-xs mt-2 pt-2"
                  style={{
                    color: "var(--muted)",
                    borderTop: "1px solid var(--border)",
                    letterSpacing: "0.01em",
                  }}
                >
                  {t("map.shown", { count: visiblePoints.length })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <MapView points={visiblePoints} />
    </div>
  );
}
