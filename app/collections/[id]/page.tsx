import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DynamicEntryForm from "@/components/DynamicEntryForm";
import DeleteEntryButton from "@/components/DeleteEntryButton";
import type { FieldDef } from "@/types/collection";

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

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{collection.name}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {collection.entries.length} entries
        </p>
      </div>

      <DynamicEntryForm collectionId={collection.id} fields={fields} />

      {/* Entries table, columns derived from fieldSchema */}
      <div className="overflow-x-auto border rounded-xl">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {fields.map((f) => (
                <th key={f.key} className="text-left font-medium px-4 py-3">
                  {f.label}
                </th>
              ))}
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody>
            {collection.entries.map((entry) => {
              const data = entry.data as Record<string, unknown>;
              return (
                <tr key={entry.id} className="border-t">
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
                  No entries yet. Add your first one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function renderCell(value: unknown, field: FieldDef): string {
  if (value === undefined || value === null) return "—";
  if (field.type === "rating") return "★".repeat(value as number);
  return String(value);
}