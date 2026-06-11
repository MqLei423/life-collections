"use client";

import { useRouter } from "next/navigation";
import { deleteEntry } from "@/app/actions/entries";

export default function DeleteEntryButton({
  entryId,
  collectionId,
}: {
  entryId: string;
  collectionId: string;
}) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Delete this entry?")) return;
    await deleteEntry({ entryId, collectionId });
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      className="text-xs text-orange-400 hover:text-red-700 cursor-pointer"
    >
      Delete
    </button>
  );
}