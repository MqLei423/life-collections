"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireUserId, requireOwnedCollection } from "@/lib/owner";

export async function createGroup(input: { name: string }) {
  if (!input.name.trim()) {
    return { error: "Name cannot be empty" };
  }

  const userId = await requireUserId();

  const group = await prisma.group.create({
    data: {
      userId,
      name: input.name.trim(),
    },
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
  await requireOwnedCollection(input.collectionId);
  await prisma.collection.update({
    where: { id: input.collectionId },
    data: { groupId: input.groupId },
  });

  revalidatePath("/collections");
  return { ok: true };
}