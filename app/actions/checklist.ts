"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { normalizeMatch } from "@/lib/checklist";
import { requireOwnedCollection } from "@/lib/owner";
import { getT } from "@/lib/i18n/server";

export async function setCollectionMode(input: {
  collectionId: string;
  mode: "log" | "checklist";
  matchFieldKey?: string | null;
}) {
  await requireOwnedCollection(input.collectionId);
  await prisma.collection.update({
    where: { id: input.collectionId },
    data: {
      mode: input.mode,
      // Only keep a match field while in checklist mode
      matchFieldKey:
        input.mode === "checklist" ? input.matchFieldKey ?? null : null,
    },
  });
  revalidatePath(`/collections/${input.collectionId}`);
  return { ok: true };
}

export async function addChecklistItem(input: {
  collectionId: string;
  label: string;
}) {
  await requireOwnedCollection(input.collectionId);
  const label = input.label.trim();
  const t = await getT();
  if (!label) return { error: t("errors.labelEmpty") };

  const matchKey = normalizeMatch(label);

  const existing = await prisma.checklistItem.findFirst({
    where: { collectionId: input.collectionId, matchKey },
  });
  if (existing) return { error: t("errors.itemExists") };

  await prisma.checklistItem.create({
    data: {
      collectionId: input.collectionId,
      data: { label },
      matchKey,
    },
  });
  revalidatePath(`/collections/${input.collectionId}`);
  return { ok: true };
}

export async function deleteChecklistItem(input: {
  itemId: string;
  collectionId: string;
}) {
  await requireOwnedCollection(input.collectionId);
  await prisma.checklistItem.delete({ where: { id: input.itemId } });
  revalidatePath(`/collections/${input.collectionId}`);
  return { ok: true };
}

// One-click seed: pull distinct match-field values from existing entries
// into the checklist (skipping any already there).
export async function seedChecklistFromEntries(input: {
  collectionId: string;
}) {
  await requireOwnedCollection(input.collectionId);
  const collection = await prisma.collection.findUnique({
    where: { id: input.collectionId },
    include: { entries: true, checklistItems: true },
  });
  if (!collection || !collection.matchFieldKey) {
    return { error: (await getT())("errors.pickMatchField") };
  }

  const matchFieldKey = collection.matchFieldKey;
  const existingKeys = new Set(
    collection.checklistItems.map((c) => c.matchKey)
  );

  // matchKey -> original label (first-seen casing)
  const seen = new Map<string, string>();
  for (const e of collection.entries) {
    const data = e.data as Record<string, unknown>;
    const raw = data[matchFieldKey];
    const key = normalizeMatch(raw);
    if (!key || existingKeys.has(key) || seen.has(key)) continue;
    seen.set(key, String(raw).trim());
  }

  if (seen.size === 0) return { ok: true, added: 0 };

  await prisma.checklistItem.createMany({
    data: Array.from(seen.entries()).map(([matchKey, label]) => ({
      collectionId: input.collectionId,
      data: { label },
      matchKey,
    })),
  });

  revalidatePath(`/collections/${input.collectionId}`);
  return { ok: true, added: seen.size };
}