import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { FieldDef } from "@/types/collection";
import { gradientFor } from "@/lib/gradient";

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { entries: true } } },
  });

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: "var(--foreground)" }}>My Collections</h1>
        <Link
          href="/collections/new"
          className="btn-primary"
        >
          + New
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {collections.map((c) => {
          const fields = c.fieldSchema as unknown as FieldDef[];
          return (
            <Link
              key={c.id}
              href={`/collections/${c.id}`}
              className="group bg-white rounded-2xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
              style={{ border: "1px solid var(--border)" }}
            >
              <div
                className={`h-24 rounded-xl bg-gradient-to-br ${gradientFor(
                  c.name
                )} flex items-center justify-center mb-4`}
              >
                <span className="text-4xl text-white font-bold drop-shadow">
                  {c.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <h2 className="font-medium transition-colors" style={{ color: "var(--foreground)" }}>
                {c.name}
              </h2>
              <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                {c._count.entries} entries · {fields.length} fields
              </p>
            </Link>
          );
        })}
      </div>

      {collections.length === 0 && (
        <p className="text-center mt-16" style={{ color: "var(--muted)" }}>
          No collections yet. Create your first one.
        </p>
      )}
    </div>
  );
}