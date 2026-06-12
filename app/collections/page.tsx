import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { FieldDef } from "@/types/collection";
import GroupManager from "@/components/GroupManager";
import CollectionCard from "@/components/CollectionCard";
import { auth } from "@/auth";

export default async function CollectionsPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [groups, collections] = await Promise.all([
    prisma.group.findMany({ 
      where: { userId },
      orderBy: { createdAt: "asc" } }),
    prisma.collection.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { entries: true } } },
    }),
  ]);

  const groupOptions = groups.map((g) => ({ id: g.id, name: g.name }));

  // Shape a collection row into the props CollectionCard expects
  const cardData = (c: (typeof collections)[number]) => ({
    id: c.id,
    name: c.name,
    groupId: c.groupId,
    entryCount: c._count.entries,
    fieldCount: (c.fieldSchema as unknown as FieldDef[]).length,
  });

  const ungrouped = collections.filter((c) => c.groupId === null);

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <h1
          className="text-2xl font-semibold"
          style={{ color: "var(--foreground)" }}
        >
          My Collections
        </h1>
        <div className="flex items-center gap-3">
          <GroupManager groups={groupOptions} />
          <Link href="/collections/new" className="btn-primary">
            + New
          </Link>
        </div>
      </div>

      {/* One section per group */}
      {groups.map((group) => {
        const items = collections.filter((c) => c.groupId === group.id);
        return (
          <section key={group.id} className="mb-10">
            <h2
              className="text-xs font-semibold uppercase tracking-wide mb-3"
              style={{ color: "var(--muted)" }}
            >
              {group.name}
              <span className="ml-2 font-normal normal-case">
                {items.length}
              </span>
            </h2>
            {items.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                No collections here yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {items.map((c) => (
                  <CollectionCard
                    key={c.id}
                    collection={cardData(c)}
                    groupOptions={groupOptions}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}

      {/* Ungrouped */}
      <section className="mb-10">
        <h2
          className="text-xs font-semibold uppercase tracking-wide mb-3"
          style={{ color: "var(--muted)" }}
        >
          Ungrouped
          <span className="ml-2 font-normal normal-case">
            {ungrouped.length}
          </span>
        </h2>
        {ungrouped.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Nothing here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {ungrouped.map((c) => (
              <CollectionCard
                key={c.id}
                collection={cardData(c)}
                groupOptions={groupOptions}
              />
            ))}
          </div>
        )}
      </section>

      {collections.length === 0 && (
        <p className="text-center mt-16" style={{ color: "var(--muted)" }}>
          No collections yet. Create your first one.
        </p>
      )}
    </div>
  );
}