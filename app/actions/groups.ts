"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Not authenticated");
  }
  return { id: session.user.id };
}

export async function createGroup(input: { name: string }) {
  if (!input.name.trim()) {
    return { error: "Name cannot be empty" };
  }

  const user = await getCurrentUser();

  const group = await prisma.group.create({
    data: {
      userId: user.id,
      name: input.name.trim(),
    },
  });

  revalidatePath("/collections");
  return { group };
}

export async function deleteGroup(input: { groupId: string }) {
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
  await prisma.collection.update({
    where: { id: input.collectionId },
    data: { groupId: input.groupId },
  });

  revalidatePath("/collections");
  return { ok: true };
}