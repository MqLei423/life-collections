"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CollectionCard from "@/components/CollectionCard";
import Collapsible from "@/components/Collapsible";
import { createGroup, deleteGroup, moveGroup } from "@/app/actions/groups";
import { MAX_DEPTH } from "@/lib/groupTree";
import { useT } from "@/lib/i18n/client";

interface CardData {
  id: string;
  name: string;
  groupId: string | null;
  entryCount: number;
  fieldCount: number;
  coverImageUrl: string | null;
}

interface TreeNode {
  id: string;
  name: string;
  parentId: string | null;
  children: TreeNode[];
  collections: CardData[];
}

interface MoveOption {
  id: string;
  name: string;
  depth: number;
}

export default function GroupTree({
  tree,
  ungrouped,
  moveOptions,
}: {
  tree: TreeNode[];
  ungrouped: CardData[];
  moveOptions: MoveOption[];
}) {
  const router = useRouter();
  const t = useT();
  // Default: every group expanded
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [actionsFor, setActionsFor] = useState<string | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!(e.target as Element).closest("[data-group-actions]")) {
        setActionsFor(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [newName, setNewName] = useState("");

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function expandAll() {
    const ids = new Set<string>();
    function collect(nodes: TreeNode[]) {
      for (const n of nodes) {
        ids.add(n.id);
        collect(n.children);
      }
    }
    collect(tree);
    setExpanded(ids);
  }

  function collapseAll() {
    setExpanded(new Set());
  }

  async function handleAddSub(parentId: string) {
    if (!newName.trim()) return;
    const res = await createGroup({ name: newName, parentId });
    if (res?.error) {
      alert(res.error);
      return;
    }
    setNewName("");
    setAddingTo(null);
    router.refresh();
  }

  async function handleMove(groupId: string, parentId: string | null) {
    const res = await moveGroup({ groupId, parentId });
    if (res?.error) alert(res.error);
    setActionsFor(null);
    router.refresh();
  }

  async function handleDelete(groupId: string, groupName: string) {
    if (!confirm(t("collections.confirmDeleteGroup", { name: groupName }))) {
      return;
    }
    await deleteGroup({ groupId });
    setActionsFor(null);
    router.refresh();
  }

  function renderNode(node: TreeNode, depth: number) {
    const isOpen = expanded.has(node.id);
    const canAddSub = depth < MAX_DEPTH;

    return (
      <div key={node.id} className="mb-1">
        {/* Header */}
        <div className="flex items-center gap-2 py-1.5">
          <button
            onClick={() => toggle(node.id)}
            className="cursor-pointer text-lg leading-none w-8 h-8 shrink-0 rounded-md hover:bg-[var(--hover-overlay)] transition-colors flex items-center justify-center"
            style={{ color: "var(--muted)" }}
            aria-label={isOpen ? t("collections.collapse") : t("collections.expand")}
          >
            <span
              className="inline-block"
              style={{
                transition: "transform 0.2s ease",
                transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
              }}
            >
              ▾
            </span>
          </button>
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            {node.name}
            <span className="ml-2 font-normal normal-case">
              {node.collections.length + node.children.length}
            </span>
          </span>

          <div className="relative ml-2" data-group-actions>
            <button
              onClick={() => {
                setActionsFor(actionsFor === node.id ? null : node.id);
                setAddingTo(null);
              }}
              className="w-8 h-8 rounded-md cursor-pointer hover:bg-[var(--hover-overlay)] transition-colors flex items-center justify-center text-lg leading-none"
              style={{ color: "var(--muted)" }}
              aria-label={t("common.showActionsFor", { name: node.name })}
              title={t("collections.moveGroup")}
            >
              ...
            </button>
            {actionsFor === node.id && (
              <div
                className="absolute left-0 top-9 z-10 flex w-52 flex-col items-stretch gap-2 rounded-lg bg-[var(--card)] p-3 shadow-lg"
                style={{
                  border: "1px solid var(--border)",
                }}
              >
                {canAddSub && (
                  <button
                    onClick={() => {
                      setAddingTo(addingTo === node.id ? null : node.id);
                      setActionsFor(null);
                      setNewName("");
                    }}
                    className="text-left text-xs cursor-pointer hover:bg-[var(--hover-overlay)] rounded px-2 py-1.5"
                    style={{ color: "var(--accent)" }}
                  >
                    {t("collections.addSubgroup")}
                  </button>
                )}
                <select
                  value=""
                  onChange={(e) =>
                    handleMove(
                      node.id,
                      e.target.value === "__top" ? null : e.target.value
                    )
                  }
                  className="w-full text-xs rounded px-2 py-1.5 cursor-pointer"
                  style={{
                    border: "1px solid var(--border)",
                    color: "var(--muted)",
                  }}
                >
                  <option value="">{t("collections.moveTo")}</option>
                  <option value="__top">{t("collections.topLevel")}</option>
                  {moveOptions
                    .filter((o) => o.id !== node.id)
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {"\u00A0\u00A0".repeat(Math.max(0, o.depth - 1))}
                        {o.name}
                      </option>
                    ))}
                </select>
                <button
                  onClick={() => handleDelete(node.id, node.name)}
                  className="text-left text-xs cursor-pointer hover:bg-[var(--hover-overlay)] rounded px-2 py-1.5"
                  style={{ color: "#dc2626" }}
                >
                  {t("common.delete")}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Add-subgroup inline input */}
        {addingTo === node.id && (
          <div className="flex gap-2 my-2 ml-6">
            <input
              autoFocus
              className="rounded px-2 py-1 text-sm"
              style={{ border: "1px solid var(--border)" }}
              placeholder={t("collections.subgroupPlaceholder")}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddSub(node.id)}
            />
            <button
              onClick={() => handleAddSub(node.id)}
              className="text-white rounded px-3 py-1 text-sm cursor-pointer shrink-0"
              style={{ background: "var(--accent)" }}
            >
              {t("common.add")}
            </button>
          </div>
        )}

        {/* Body: collections + child groups, indented one level */}
        <Collapsible open={isOpen}>
          <div className="ml-6">
            {node.collections.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 my-2">
                {node.collections.map((c) => (
                  <CollectionCard
                    key={c.id}
                    collection={c}
                    groupOptions={moveOptions}
                  />
                ))}
              </div>
            )}
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        </Collapsible>
      </div>
    );
  }

  return (
    <div>
      {tree.length > 0 && (
        <div className="flex justify-end mb-3">
          {/* Anything open → offer to collapse; otherwise offer to expand */}
          <button
            onClick={expanded.size > 0 ? collapseAll : expandAll}
            className="nav-link text-xs cursor-pointer"
            style={{ color: "var(--accent)" }}
          >
            {expanded.size > 0
              ? t("collections.collapseAll")
              : t("collections.expandAll")}
          </button>
        </div>
      )}

      {tree.map((root) => renderNode(root, 1))}

      {/* Ungrouped */}
      <div className="mt-8">
        <div className="flex items-center gap-2 py-1.5">
          <span className="w-4 shrink-0" />
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            {t("common.ungrouped")}
            <span className="ml-2 font-normal normal-case">
              {ungrouped.length}
            </span>
          </span>
        </div>
        {ungrouped.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 ml-6 mt-2">
            {ungrouped.map((c) => (
              <CollectionCard
                key={c.id}
                collection={c}
                groupOptions={moveOptions}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
