"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { FieldDef } from "@/types/collection";
import { requireUserId, requireOwnedCollection } from "@/lib/owner";
import { getT } from "@/lib/i18n/server";

export async function createCollection(input: {
  name: string;
  icon?: string;
  fields: FieldDef[];
}) {
  // 服务端校验
  const t = await getT();
  if (!input.name.trim()) {
    return { error: t("errors.nameEmpty") };
  }
  if (input.fields.length === 0) {
    return { error: t("errors.noFields") };
  }
  const keys = input.fields.map((f) => f.key);
  if (new Set(keys).size !== keys.length) {
    return { error: t("errors.duplicateKey") };
  }

  const userId = await requireUserId();

  const collection = await prisma.collection.create({
    data: {
      userId,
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
  await requireOwnedCollection(input.collectionId);
  // Cascade in the schema also removes all entries + checklist items
  await prisma.collection.delete({
    where: { id: input.collectionId },
  });

  revalidatePath("/collections");
  return { ok: true };
}