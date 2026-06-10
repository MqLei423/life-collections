"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FieldSchemaBuilder from "@/components/FieldSchemaBuilder";
import { createCollection } from "@/app/actions/collections";
import type { FieldDef } from "@/types/collection";

export default function NewCollectionPage() {
  const router = useRouter();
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
      <h1 className="text-2xl font-bold mb-6">New Collection</h1>

      <label className="block mb-6">
        <span className="text-sm font-medium">Name</span>
        <input
          className="mt-1 border rounded px-3 py-2 w-full"
          placeholder="e.g. Conrad Hotels"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <h2 className="text-sm font-medium mb-2">Fields</h2>
      <FieldSchemaBuilder fields={fields} onChange={setFields} />

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 bg-black text-white rounded px-6 py-2 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Create"}
      </button>
    </div>
  );
}