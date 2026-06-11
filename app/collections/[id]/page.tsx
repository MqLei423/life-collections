import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DynamicEntryForm from "@/components/DynamicEntryForm";
import DeleteEntryButton from "@/components/DeleteEntryButton";
import type { FieldDef } from "@/types/collection";
import DeleteCollectionButton from "@/components/DeleteCollectionButton";
import { computeStats } from "@/lib/stats";
import StatCards from "@/components/StatCards";

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const collection = await prisma.collection.findUnique({
    where: { id },
    include: {
      entries: { orderBy: { createdAt: "desc" } },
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

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{collection.name}</h1>
          <p className="text-sm text-gray-500 mt-1">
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
        <StatCards stats={stats} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left: entries table */}
        <div className="overflow-x-auto bg-white border rounded-xl">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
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
                    className="border-t group hover:bg-gray-50 transition-colors"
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
                    className="px-4 py-10 text-center text-gray-400"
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
  return String(value);
}