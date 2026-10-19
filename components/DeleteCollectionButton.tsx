"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCollection } from "@/app/actions/collections";
import { useT } from "@/lib/i18n/client";

export default function DeleteCollectionButton({
  collectionId,
  collectionName,
  entryCount,
}: {
  collectionId: string;
  collectionName: string;
  entryCount: number;
}) {
  const router = useRouter();
  const t = useT();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const message =
      entryCount > 0
        ? t("collection.confirmDeleteWithEntries", { name: collectionName, count: entryCount })
        : t("collection.confirmDelete", { name: collectionName });
    if (!confirm(message)) return;

    setDeleting(true);
    await deleteCollection({ collectionId });
    router.push("/collections");
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="text-sm text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors cursor-pointer"
    >
      {deleting ? t("collection.deleting") : t("collection.delete")}
    </button>
  );
}