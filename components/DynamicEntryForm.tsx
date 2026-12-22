"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createEntry } from "@/app/actions/entries";
import type { FieldDef } from "@/types/collection";
import LocationInput from "@/components/LocationInput";
import type { LocationValue } from "@/types/collection";
import { useT } from "@/lib/i18n/client";

interface Props {
  collectionId: string;
  fields: FieldDef[];
}

export default function DynamicEntryForm({ collectionId, fields }: Props) {
  const router = useRouter();
  const t = useT();
  const [data, setData] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  // True while the open/close transition runs
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!animating) return;
    const id = setTimeout(() => setAnimating(false), DURATION);
    return () => clearTimeout(id);
  }, [animating]);

  function toggle(next: boolean) {
    setAnimating(true);
    setOpen(next);
  }

  function setValue(key: string, value: unknown) {
    setData((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    setSaving(true);
    setError("");
    const result = await createEntry({ collectionId, data });
    if (result.error) {
      setError(result.error);
      setSaving(false);
      return;
    }
    setData({}); // reset form for quick consecutive entries
    setSaving(false);
    router.refresh();
  }

  // Clip a section only while it is hidden or moving, so the "+" hover
  // shadow and the location dropdown aren't cut off at rest.
  const clip = !open || animating ? "overflow-hidden" : "";
  const rows = (shown: boolean) => ({
    display: "grid",
    gridTemplateRows: shown ? "1fr" : "0fr",
    opacity: shown ? 1 : 0,
    transition: `grid-template-rows ${DURATION}ms ease, opacity ${DURATION}ms ease`,
  });

  return (
    <div
      className={`ml-auto ${open ? "w-full lg:w-[340px]" : "w-11"}`}
      style={{ transition: `width ${DURATION}ms ease` }}
    >
      {/* Collapsed: a "+" button */}
      <div style={rows(!open)} inert={open}>
        <div className={`min-h-0 ${open || animating ? "overflow-hidden" : ""}`}>
          <button
            type="button"
            onClick={() => toggle(true)}
            aria-label={t("entries.addTitle")}
            title={t("entries.addTitle")}
            className="add-entry-fab"
          >
            <PlusIcon />
          </button>
        </div>
      </div>

      {/* Expanded: the form */}
      <div style={rows(open)} inert={!open}>
        <div className={`min-h-0 ${clip}`}>
          <div className="w-full lg:w-[340px] bg-[var(--card)] rounded-2xl p-5 space-y-4" style={{ border: "1px solid var(--border)" }}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold" style={{ color: "var(--foreground)" }}>{t("entries.addTitle")}</h2>
              <button
                type="button"
                onClick={() => toggle(false)}
                aria-label={t("entries.minimize")}
                title={t("entries.minimize")}
                className="flex items-center justify-center w-7 h-7 rounded-md transition-colors hover:bg-[var(--border)]"
                style={{ color: "var(--muted)" }}
              >
                <MinusIcon />
              </button>
            </div>

            {fields.map((f) => (
              <FieldInput
                key={f.key}
                field={f}
                value={data[f.key]}
                onChange={(v) => setValue(f.key, v)}
              />
            ))}

            {error && <p className="text-sm text-red-500">{error}</p>}

            <button
              onClick={handleSubmit}
              disabled={saving}
              className="btn-primary"
            >
              {saving ? t("common.saving") : t("common.add")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const DURATION = 300;

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path d="M9 3.5V14.5M3.5 9H14.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M3 7H11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

// Renders the right input control for a given field type.
// This switch is the heart of the dynamic form.
export function FieldInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const t = useT();
  const base = "mt-1 rounded-lg px-3 py-2 w-full bg-[var(--card)] transition-colors";

  switch (field.type) {
    case "text":
      return (
        <label className="block">
          <span className="text-sm font-medium">{field.label}</span>
          <input
            className={base}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
      );

    case "number":
      return (
        <label className="block">
          <span className="text-sm font-medium">{field.label}</span>
          <input
            type="number"
            className={base}
            value={(value as number) ?? ""}
            onChange={(e) =>
              onChange(e.target.value === "" ? "" : Number(e.target.value))
            }
          />
        </label>
      );

    case "date":
      return (
        <label className="block">
          <span className="text-sm font-medium">{field.label}</span>
          <input
            type="date"
            className={base}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
      );
    
    case "location":
      return (
        <div>
          <span className="text-sm font-medium">{field.label}</span>
          <LocationInput
            value={value as LocationValue | undefined}
            onChange={(v) => onChange(v)}
          />
        </div>
      );

    case "select":
      return (
        <label className="block">
          <span className="text-sm font-medium">{field.label}</span>
          <select
            className={base}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">{t("entries.selectPlaceholder")}</option>
            {field.options?.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      );

    case "rating":
      return (
        <div>
          <span className="text-sm font-medium">{field.label}</span>
          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange(n === value ? null : n)}
                className={`text-2xl ${
                  (value as number) >= n ? "text-yellow-400" : "text-[var(--border)]"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>
      );

    default:
      return null;
  }
}
