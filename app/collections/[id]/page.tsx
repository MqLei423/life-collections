import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DynamicEntryForm from "@/components/DynamicEntryForm";
import DeleteEntryButton from "@/components/DeleteEntryButton";
import type { FieldDef } from "@/types/collection";
import DeleteCollectionButton from "@/components/DeleteCollectionButton";
import { computeStats } from "@/lib/stats";
import StatCards from "@/components/StatCards";
import Link from "next/link";
import ChecklistModeControl from "@/components/ChecklistModeControl";
import ChecklistPanel from "@/components/ChecklistPanel";
import { computeChecklistProgress } from "@/lib/checklist";
import { auth } from "@/auth";

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  
  const collection = await prisma.collection.findUnique({
    where: { id, userId: session!.user.id },
    include: {
      entries: { orderBy: { createdAt: "desc" } },
      checklistItems: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!collection) notFound();

  const fields = collection.fieldSchema as unknown as FieldDef[];

  const stats = computeStats(
    fields,
    collection.entries.map((e) => ({
      data: e.data as Record<string, unknown>,
    }))
  );

  const progress = computeChecklistProgress(
    collection.matchFieldKey,
    collection.entries.map((e) => ({ data: e.data as Record<string, unknown> })),
    collection.checklistItems.map((c) => ({
      id: c.id,
      data: c.data as Record<string, unknown>,
      matchKey: c.matchKey,
    }))
  );

  return (
    <div className="max-w-6xl mx-auto p-8">
      <Link
        href="/collections"
        className="text-sm text-gray-500 hover:text-black transition-colors inline-block mb-4"
      >
        ← All collections
      </Link>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1
            className="font-display text-3xl font-semibold"
            style={{ color: "var(--foreground)" }}
          >
            {collection.name}
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
            {collection.entries.length} entries
          </p>
        </div>
        <DeleteCollectionButton
          collectionId={collection.id}
          collectionName={collection.name}
          entryCount={collection.entries.length}
        />
      </div>

      <div className="mb-6">
        <ChecklistModeControl
          collectionId={collection.id}
          mode={collection.mode}
          matchFieldKey={collection.matchFieldKey}
          fields={fields}
        />
      </div>

      {collection.mode === "checklist" && (
        <div className="mb-8">
          <ChecklistPanel
            collectionId={collection.id}
            matchFieldKey={collection.matchFieldKey}
            progress={progress}
          />
        </div>
      )}

      <div className="mb-6">
        <StatCards stats={stats} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left: entries table */}
        <div
          className="overflow-x-auto bg-white rounded-2xl"
          style={{ border: "1px solid var(--border)" }}
        >
          <table className="w-full text-sm">
            <thead
              className="text-xs uppercase tracking-wider"
              style={{ background: "var(--surface)", color: "var(--muted)" }}
            >
              <tr>
                {fields.map((f) => (
                  <th key={f.key} className="text-left font-medium px-4 py-3.5">
                    {f.label}
                  </th>
                ))}
                <th className="px-4 py-3.5 w-16"></th>
              </tr>
            </thead>
            <tbody>
              {collection.entries.map((entry) => {
                const data = entry.data as Record<string, unknown>;
                return (
                  <tr
                    key={entry.id}
                    className="entry-row transition-colors"
                    style={{ borderTop: "1px solid var(--border)" }}
                  >
                    {fields.map((f) => (
                      <td key={f.key} className="px-4 py-3">
                        {renderCell(data[f.key], f)}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <DeleteEntryButton
                        entryId={entry.id}
                        collectionId={collection.id}
                      />
                    </td>
                  </tr>
                );
              })}
              {collection.entries.length === 0 && (
                <tr>
                  <td
                    colSpan={fields.length + 1}
                    className="px-4 py-10 text-center"
                    style={{ color: "var(--muted)" }}
                  >
                    No entries yet. Add your first one on the right.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Right: sticky entry form */}
        <div className="lg:sticky lg:top-20">
          <DynamicEntryForm collectionId={collection.id} fields={fields} />
        </div>
      </div>
    </div>
  );
}

function renderCell(value: unknown, field: FieldDef): string {
  if (value === undefined || value === null) return "—";
  if (field.type === "rating") return "★".repeat(value as number);
  if (field.type === "location") {
    const v = value as { label?: string };
    return v.label ?? "—";
  }
  return String(value);
}