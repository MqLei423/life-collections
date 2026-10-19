import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { FieldDef } from "@/types/collection";
import GroupManager from "@/components/GroupManager";
import GroupTree from "@/components/GroupTree";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import { auth } from "@/auth";
import { buildGroupTree, type GroupTreeNode } from "@/lib/groupTree";
import { getT } from "@/lib/i18n/server";

interface CardData {
  id: string;
  name: string;
  groupId: string | null;
  entryCount: number;
  fieldCount: number;
  coverImageUrl: string | null;
}

export default async function CollectionsPage() {
  const session = await auth();
  const userId = session!.user.id;
  const t = await getT();

  const [groups, collections] = await Promise.all([
    prisma.group.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, parentId: true },
    }),
    prisma.collection.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { entries: true } } },
    }),
  ]);

  // Shape a collection row into the props CollectionCard expects
  const cardData = (c: (typeof collections)[number]): CardData => ({
    id: c.id,
    name: c.name,
    groupId: c.groupId,
    entryCount: c._count.entries,
    fieldCount: (c.fieldSchema as unknown as FieldDef[]).length,
    coverImageUrl: c.coverImageUrl,
  });

  const collectionCards = collections.map(cardData);
  const { tree, ungrouped } = buildGroupTree(groups, collectionCards);

  const moveOptions: { id: string; name: string; depth: number }[] = [];
  function appendMoveOptions(nodes: GroupTreeNode<CardData>[], depth = 1) {
    for (const node of nodes) {
      moveOptions.push({ id: node.id, name: node.name, depth });
      appendMoveOptions(node.children, depth + 1);
    }
  }
  appendMoveOptions(tree);

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <h1
          className="font-display text-3xl font-semibold"
          style={{ color: "var(--foreground)" }}
        >
          {t("collections.title")}
        </h1>
        <div className="flex items-center gap-3">
          <GroupManager />
          <Link href="/collections/new" className="btn-primary">
            {t("collections.newCollection")}
          </Link>
        </div>
      </div>

      <GroupTree tree={tree} ungrouped={ungrouped} moveOptions={moveOptions} />

      {collections.length === 0 && (
        <p className="text-center mt-16" style={{ color: "var(--muted)" }}>
          {t("collections.empty")}
        </p>
      )}

      <ScrollToTopButton />
    </div>
  );
}
