"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCollection } from "@/app/actions/collections";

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
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const message =
      entryCount > 0
        ? `Delete "${collectionName}" and its ${entryCount} entries? This cannot be undone.`
        : `Delete "${collectionName}"?`;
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
      {deleting ? "Deleting..." : "Delete collection"}
    </button>
  );
}