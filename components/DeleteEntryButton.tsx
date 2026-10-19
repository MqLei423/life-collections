"use client";

import { useRouter } from "next/navigation";
import { deleteEntry } from "@/app/actions/entries";
import { useT } from "@/lib/i18n/client";

export default function DeleteEntryButton({
  entryId,
  collectionId,
}: {
  entryId: string;
  collectionId: string;
}) {
  const router = useRouter();
  const t = useT();

  async function handleDelete() {
    if (!confirm(t("entries.confirmDelete"))) return;
    await deleteEntry({ entryId, collectionId });
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      className="text-xs text-orange-400 hover:text-red-700 cursor-pointer"
    >
      {t("common.delete")}
    </button>
  );
}