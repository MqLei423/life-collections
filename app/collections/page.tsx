import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { FieldDef } from "@/types/collection";

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { entries: true } } },
  });

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Collections</h1>
        <Link
          href="/collections/new"
          className="bg-black text-white rounded px-4 py-2 hover:bg-gray-800"
        >
          + New
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {collections.map((c) => {
          const fields = c.fieldSchema as unknown as FieldDef[];
          return (
            <Link
              key={c.id}
              href={`/collections/${c.id}`}
              className="border rounded-xl p-5 hover:shadow-md transition-shadow"
            >
              {/* Cover placeholder: first letter + gradient.
                  Swap for an S3 image later via coverImageUrl. */}
              <div className="h-24 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center mb-3">
                <span className="text-4xl text-white font-bold">
                  {c.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <h2 className="font-semibold">{c.name}</h2>
              <p className="text-sm text-gray-500 mt-1">
                {c._count.entries} entries · {fields.length} fields
              </p>
            </Link>
          );
        })}
      </div>

      {collections.length === 0 && (
        <p className="text-gray-400 text-center mt-16">
          No collections yet. Create your first one.
        </p>
      )}
    </div>
  );
}