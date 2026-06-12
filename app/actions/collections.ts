"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { FieldDef } from "@/types/collection";
import { auth } from "@/auth";

async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Not authenticated");
  }
  return { id: session.user.id };
}

export async function createCollection(input: {
  name: string;
  icon?: string;
  fields: FieldDef[];
}) {
  // 服务端校验
  if (!input.name.trim()) {
    return { error: "Name cannot be empty" };
  }
  if (input.fields.length === 0) {
    return { error: "Length cannot be zero" };
  }
  const keys = input.fields.map((f) => f.key);
  if (new Set(keys).size !== keys.length) {
    return { error: "key cannot be duplicated" };
  }

  const user = await getCurrentUser();

  const collection = await prisma.collection.create({
    data: {
      userId: user.id,
      name: input.name.trim(),
      icon: input.icon,
      mode: "log",
      fieldSchema: input.fields as any, 
    },
  });

  revalidatePath("/collections");
  return { collection };
}

export async function deleteCollection(input: { collectionId: string }) {
  // Cascade in the schema also removes all entries + checklist items
  await prisma.collection.delete({
    where: { id: input.collectionId },
  });

  revalidatePath("/collections");
  return { ok: true };
}