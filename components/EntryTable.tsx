"use client";

import { useState, useMemo } from "react";
import EntryTableRow from "@/components/EntryTableRow";
import type { FieldDef } from "@/types/collection";
import { useT } from "@/lib/i18n/client";

type SortDir = "asc" | "desc";

interface SortState {
  key: string;
  dir: SortDir;
}

const SORTABLE_TYPES = new Set(["text", "number", "date", "select", "rating"]);

function compareValues(a: unknown, b: unknown, type: string): number {
  if (a === undefined || a === null) return 1;
  if (b === undefined || b === null) return -1;
  if (type === "number" || type === "rating") return (a as number) - (b as number);
  if (type === "date") return new Date(a as string).getTime() - new Date(b as string).getTime();
  return String(a).localeCompare(String(b));
}

function SortArrow({ dir, active }: { dir: SortDir; active: boolean }) {
  return (
    <svg
      width="10"
      height="12"
      viewBox="0 0 10 12"
      fill="none"
      style={{
        color: active ? "var(--accent)" : "var(--muted)",
        opacity: active ? 1 : 0.35,
        transition: "opacity 0.15s, color 0.15s",
      }}
    >
      {dir === "asc" ? (
        <path d="M5 10V2M2 5L5 2L8 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M5 2V10M2 7L5 10L8 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

interface Entry {
  id: string;
  data: Record<string, unknown>;
}

interface Props {
  collectionId: string;
  fields: FieldDef[];
  entries: Entry[];
}

export default function EntryTable({ collectionId, fields, entries }: Props) {
  const [sort, setSort] = useState<SortState | null>(null);
  const t = useT();

  function handleSort(field: FieldDef) {
    setSort((prev) => {
      if (prev?.key === field.key) {
        return { key: field.key, dir: prev.dir === "asc" ? "desc" : "asc" };
      }
      return { key: field.key, dir: "asc" };
    });
  }

  const sorted = useMemo(() => {
    if (!sort) return entries;
    const field = fields.find((f) => f.key === sort.key);
    if (!field) return entries;
    return [...entries].sort((a, b) => {
      const cmp = compareValues(a.data[sort.key], b.data[sort.key], field.type);
      return sort.dir === "asc" ? cmp : -cmp;
    });
  }, [entries, sort, fields]);

  return (
    <table className="w-full text-sm">
      <thead
        className="text-xs uppercase tracking-wider"
        style={{ background: "var(--surface)", color: "var(--muted)" }}
      >
        <tr>
          {fields.map((f) => {
            const sortable = SORTABLE_TYPES.has(f.type);
            const isActive = sort?.key === f.key;
            const dir = isActive ? sort!.dir : "asc";

            return (
              <th key={f.key} className="text-left font-medium px-4 py-3.5">
                {sortable ? (
                  <button
                    onClick={() => handleSort(f)}
                    className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                    style={{ color: "inherit" }}
                  >
                    <span>{f.label}</span>
                    <SortArrow dir={dir} active={isActive} />
                  </button>
                ) : (
                  <span>{f.label}</span>
                )}
              </th>
            );
          })}
          <th className="px-4 py-3.5 w-32" />
        </tr>
      </thead>
      <tbody>
        {sorted.map((entry) => (
          <EntryTableRow
            key={entry.id}
            collectionId={collectionId}
            fields={fields}
            entry={entry}
          />
        ))}
        {entries.length === 0 && (
          <tr>
            <td
              colSpan={fields.length + 1}
              className="px-4 py-10 text-center"
              style={{ color: "var(--muted)" }}
            >
              {t("entries.empty")}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
