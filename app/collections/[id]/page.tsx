import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DynamicEntryForm from "@/components/DynamicEntryForm";
import EntryTable from "@/components/EntryTable";
import type { FieldDef } from "@/types/collection";
import DeleteCollectionButton from "@/components/DeleteCollectionButton";
import { computeStats } from "@/lib/stats";
import StatCards from "@/components/StatCards";
import Link from "next/link";
import ChecklistModeControl from "@/components/ChecklistModeControl";
import ChecklistPanel from "@/components/ChecklistPanel";
import { computeChecklistProgress } from "@/lib/checklist";
import { auth } from "@/auth";
import CoverUpload from "@/components/CoverUpload";
import { getT } from "@/lib/i18n/server";

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const t = await getT();

  const collection = await prisma.collection.findUnique({
    where: { id, userId: session!.user.id },
    include: {
      entries: { orderBy: { createdAt: "desc" } },
      checklistItems: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!collection) notFound();

  const fields = collection.fieldSchema as unknown as FieldDef[];

  const stats =
    collection.mode === "log"
      ? computeStats(
          t,
          fields,
          collection.entries.map((e) => ({
            data: e.data as Record<string, unknown>,
          }))
        )
      : [];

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
        className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors inline-block mb-4"
      >
        {t("collection.backToAll")}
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
            {t("collection.entryCount", { count: collection.entries.length })}
          </p>
        </div>
        <DeleteCollectionButton
          collectionId={collection.id}
          collectionName={collection.name}
          entryCount={collection.entries.length}
        />
      </div>

      <div className="mb-6">
        <CoverUpload
          collectionId={collection.id}
          collectionName={collection.name}
          coverImageUrl={collection.coverImageUrl}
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

      {collection.mode === "log" && (
        <div className="mb-6">
          <StatCards stats={stats} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left: entries table */}
        <div
          className="overflow-x-auto bg-[var(--card)] rounded-2xl"
          style={{ border: "1px solid var(--border)" }}
        >
          <EntryTable
            collectionId={collection.id}
            fields={fields}
            entries={collection.entries.map((e) => ({
              id: e.id,
              data: e.data as Record<string, unknown>,
            }))}
          />
        </div>

        {/* Right: sticky entry form */}
        <div className="lg:sticky lg:top-20">
          <DynamicEntryForm collectionId={collection.id} fields={fields} />
        </div>
      </div>
    </div>
  );
}
