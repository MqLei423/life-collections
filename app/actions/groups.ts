"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireUserId, requireOwnedCollection } from "@/lib/owner";
import { depthOf, heightOf, descendantIds, MAX_DEPTH } from "@/lib/groupTree";
import { getT } from "@/lib/i18n/server";

export async function createGroup(input: {
  name: string;
  parentId?: string | null;
}) {
  const name = input.name.trim();
  const t = await getT();
  if (!name) return { error: t("errors.nameEmpty") };

  const userId = await requireUserId();

  if (input.parentId) {
    // Fetch the user's groups; if parent isn't among them, it's not owned
    const groups = await prisma.group.findMany({
      where: { userId },
      select: { id: true, parentId: true },
    });
    if (!groups.some((g) => g.id === input.parentId)) {
      return { error: t("errors.parentNotFound") };
    }
    const parentById = new Map(groups.map((g) => [g.id, g.parentId]));
    if (depthOf(input.parentId, parentById) + 1 > MAX_DEPTH) {
      return { error: t("errors.maxDepth", { max: MAX_DEPTH }) };
    }
  }

  const group = await prisma.group.create({
    data: { userId, name, parentId: input.parentId ?? null },
  });

  revalidatePath("/collections");
  return { group };
}

export async function deleteGroup(input: { groupId: string }) {
  const userId = await requireUserId();
  const owned = await prisma.group.findFirst({
    where: { id: input.groupId, userId },
    select: { id: true },
  });
  if (!owned) throw new Error("Not found or not authorized");
  // SetNull in the schema un-groups the collections instead of deleting them
  await prisma.group.delete({
    where: { id: input.groupId },
  });

  revalidatePath("/collections");
  return { ok: true };
}

// Move a collection into a group, or out of any group (groupId = null)
export async function moveCollection(input: {
  collectionId: string;
  groupId: string | null;
}) {
  const userId = await requireOwnedCollection(input.collectionId);

  if (input.groupId) {
    const ownedGroup = await prisma.group.findFirst({
      where: { id: input.groupId, userId },
      select: { id: true },
    });
    if (!ownedGroup) return { error: (await getT())("errors.groupNotFound") };
  }

  await prisma.collection.update({
    where: { id: input.collectionId },
    data: { groupId: input.groupId },
  });

  revalidatePath("/collections");
  return { ok: true };
}

export async function moveGroup(input: {
  groupId: string;
  parentId: string | null;
}) {
  const userId = await requireUserId();

  const groups = await prisma.group.findMany({
    where: { userId },
    select: { id: true, parentId: true },
  });
  const ids = new Set(groups.map((g) => g.id));

  // The group being moved must belong to the user
  if (!ids.has(input.groupId)) {
    throw new Error("Not found or not authorized");
  }

  // Moving to top level: depth can only shrink, always allowed
  if (input.parentId === null) {
    await prisma.group.update({
      where: { id: input.groupId },
      data: { parentId: null },
    });
    revalidatePath("/collections");
    return { ok: true };
  }

  // Target must also belong to the user
  if (!ids.has(input.parentId)) {
    throw new Error("Not found or not authorized");
  }

  const parentById = new Map(groups.map((g) => [g.id, g.parentId]));
  const childrenByParent = new Map<string, string[]>();
  for (const g of groups) {
    if (g.parentId) {
      const arr = childrenByParent.get(g.parentId) ?? [];
      arr.push(g.id);
      childrenByParent.set(g.parentId, arr);
    }
  }

  const t = await getT();

  // Cycle prevention
  if (input.parentId === input.groupId) {
    return { error: t("errors.ownParent") };
  }
  if (descendantIds(input.groupId, childrenByParent).has(input.parentId)) {
    return { error: t("errors.intoDescendant") };
  }

  // Depth: target's depth + moved subtree's height must fit
  if (
    depthOf(input.parentId, parentById) +
      heightOf(input.groupId, childrenByParent) >
    MAX_DEPTH
  ) {
    return { error: t("errors.exceedDepth", { max: MAX_DEPTH }) };
  }

  await prisma.group.update({
    where: { id: input.groupId },
    data: { parentId: input.parentId },
  });
  revalidatePath("/collections");
  return { ok: true };
}
