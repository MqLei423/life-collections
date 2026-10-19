"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FieldSchemaBuilder from "@/components/FieldSchemaBuilder";
import { createCollection } from "@/app/actions/collections";
import type { FieldDef } from "@/types/collection";
import { useT } from "@/lib/i18n/client";

export default function NewCollectionPage() {
  const router = useRouter();
  const t = useT();
  const [name, setName] = useState("");
  const [fields, setFields] = useState<FieldDef[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setSaving(true);
    setError("");
    const result = await createCollection({ name, fields });
    if (result.error) {
      setError(result.error);
      setSaving(false);
      return;
    }
    router.push("/collections");
  }

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="font-display text-3xl font-semibold mb-6" style={{ color: "var(--foreground)" }}>{t("newCollection.title")}</h1>

      <label className="block mb-6">
        <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{t("newCollection.name")}</span>
        <input
          className="mt-1 px-3 py-2 w-full"
          placeholder={t("newCollection.namePlaceholder")}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <h2 className="text-sm font-medium mb-3" style={{ color: "var(--foreground)" }}>{t("newCollection.fields")}</h2>
      <FieldSchemaBuilder fields={fields} onChange={setFields} />

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="btn-primary mt-6"
      >
        {saving ? t("common.saving") : t("newCollection.create")}
      </button>
    </div>
  );
}