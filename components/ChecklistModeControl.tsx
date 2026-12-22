"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { setCollectionMode } from "@/app/actions/checklist";
import type { FieldDef } from "@/types/collection";
import { useT } from "@/lib/i18n/client";

export default function ChecklistModeControl({
  collectionId,
  mode,
  matchFieldKey,
  fields,
}: {
  collectionId: string;
  mode: string;
  matchFieldKey: string | null;
  fields: FieldDef[];
}) {
  const router = useRouter();
  const t = useT();

  // Only text/select fields make sense as an identity field
  const matchableFields = fields.filter(
    (f) => f.type === "text" || f.type === "select"
  );

  async function switchMode(next: "log" | "checklist") {
    const defaultKey =
      next === "checklist"
        ? matchFieldKey ?? matchableFields[0]?.key ?? null
        : null;
    await setCollectionMode({ collectionId, mode: next, matchFieldKey: defaultKey });
    router.refresh();
  }

  async function changeMatchField(key: string) {
    await setCollectionMode({ collectionId, mode: "checklist", matchFieldKey: key });
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        className="inline-flex rounded-lg overflow-hidden text-sm"
        style={{ border: "1px solid var(--border)" }}
      >
        {(["log", "checklist"] as const).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className="px-3 py-1.5 cursor-pointer transition-colors"
            style={
              mode === m
                ? { background: "var(--accent)", color: "#fff" }
                : { color: "var(--muted)" }
            }
          >
            {t(m === "log" ? "mode.log" : "mode.checklist")}
          </button>
        ))}
      </div>

      {fields.some((f) => f.type === "location") && (
        <Link
          href={`/map?collection=${collectionId}`}
          className="px-3 py-1.5 rounded-lg text-sm transition-colors hover:text-[var(--foreground)]"
          style={{ border: "1px solid var(--border)", color: "var(--muted)" }}
        >
          {t("mode.showOnMap")}
        </Link>
      )}

      {mode === "checklist" && (
        <label
          className="flex items-center gap-2 text-sm"
          style={{ color: "var(--muted)" }}
        >
          {t("mode.collectingBy")}
          <select
            value={matchFieldKey ?? ""}
            onChange={(e) => changeMatchField(e.target.value)}
            className="rounded px-2 py-1 text-sm cursor-pointer"
            style={{ border: "1px solid var(--border)", color: "var(--foreground)" }}
          >
            {matchableFields.length === 0 && (
              <option value="">{t("mode.noMatchableField")}</option>
            )}
            {matchableFields.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}