"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { FieldDef } from "@/types/collection";
import { requireOwnedCollection } from "@/lib/owner";
import type { Prisma } from "@prisma/client";
import { getT } from "@/lib/i18n/server";

async function cleanEntryData(
  collectionId: string,
  data: Record<string, unknown>
) {
  const collection = await prisma.collection.findUnique({
    where: { id: collectionId },
  });
  if (!collection) {
    return { error: (await getT())("errors.collectionNotFound") };
  }

  const fields = collection.fieldSchema as unknown as FieldDef[];
  const validKeys = new Set(fields.map((f) => f.key));

  // Strip any keys that are not defined in the schema.
  const cleanData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (validKeys.has(key) && value !== "" && value !== null) {
      cleanData[key] = value;
    }
  }

  return { data: cleanData };
}

export async function createEntry(input: {
  collectionId: string;
  data: Record<string, unknown>;
}) {
  await requireOwnedCollection(input.collectionId);
  const cleaned = await cleanEntryData(input.collectionId, input.data);
  if (cleaned.error) return { error: cleaned.error };

  const entry = await prisma.entry.create({
    data: {
      collectionId: input.collectionId,
      data: cleaned.data as Prisma.InputJsonObject,
    },
  });

  revalidatePath(`/collections/${input.collectionId}`);
  return { entry };
}

export async function updateEntry(input: {
  entryId: string;
  collectionId: string;
  data: Record<string, unknown>;
}) {
  await requireOwnedCollection(input.collectionId);
  const cleaned = await cleanEntryData(input.collectionId, input.data);
  if (cleaned.error) return { error: cleaned.error };

  const result = await prisma.entry.updateMany({
    where: { id: input.entryId, collectionId: input.collectionId },
    data: { data: cleaned.data as Prisma.InputJsonObject },
  });

  if (result.count === 0) return { error: (await getT())("errors.entryNotFound") };

  revalidatePath(`/collections/${input.collectionId}`);
  revalidatePath("/map");
  return { ok: true };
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
