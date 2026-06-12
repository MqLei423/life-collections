"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { FieldDef } from "@/types/collection";
import { requireOwnedCollection } from "@/lib/owner";

export async function createEntry(input: {
  collectionId: string;
  data: Record<string, unknown>;
}) {
  await requireOwnedCollection(input.collectionId);
  // Validate against the collection's fieldSchema
  const collection = await prisma.collection.findUnique({
    where: { id: input.collectionId },
  });
  if (!collection) {
    return { error: "Collection not found" };
  }

  const fields = collection.fieldSchema as unknown as FieldDef[];
  const validKeys = new Set(fields.map((f) => f.key));

  // Strip any keys that are not defined in the schema
  const cleanData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input.data)) {
    if (validKeys.has(key) && value !== "" && value !== null) {
      cleanData[key] = value;
    }
  }

  const entry = await prisma.entry.create({
    data: {
      collectionId: input.collectionId,
      data: cleanData as any,
    },
  });

  revalidatePath(`/collections/${input.collectionId}`);
  return { entry };
}

export async function deleteEntry(input: {
  entryId: string;
  collectionId: string;
}) {
  await requireOwnedCollection(input.collectionId);
  await prisma.entry.deleteMany({
    where: { id: input.entryId, collectionId: input.collectionId },
  });
  revalidatePath(`/collections/${input.collectionId}`);
  return { ok: true };
}