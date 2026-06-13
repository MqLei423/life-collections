"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { gradientFor } from "@/lib/gradient";
import { moveCollection } from "@/app/actions/groups";

interface Props {
  collection: {
    id: string;
    name: string;
    groupId: string | null;
    entryCount: number;
    fieldCount: number;
  };
  groupOptions: { id: string; name: string; depth: number }[];
}

export default function CollectionCard({ collection, groupOptions }: Props) {
  const router = useRouter();

  async function handleMove(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    const res = await moveCollection({
      collectionId: collection.id,
      groupId: value === "" ? null : value,
    });
    if (res?.error) {
      alert(res.error);
      return;
    }
    router.refresh();
  }

  return (
    <div
      className="group bg-white rounded-2xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
      style={{ border: "1px solid var(--border)" }}
    >
      <Link href={`/collections/${collection.id}`} className="block">
        <div
          className={`h-24 rounded-xl bg-gradient-to-br ${gradientFor(
            collection.name
          )} flex items-center justify-center mb-4`}
        >
          <span className="text-4xl text-white font-bold drop-shadow">
            {collection.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <h2
          className="font-medium transition-colors"
          style={{ color: "var(--foreground)" }}
        >
          {collection.name}
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
          {collection.entryCount} entries · {collection.fieldCount} fields
        </p>
      </Link>

      {/* Move-to dropdown — stays inside the card, separate from the Link */}
      <select
        value={collection.groupId ?? ""}
        onChange={handleMove}
        className="mt-4 w-full text-xs rounded-lg px-2 py-1.5"
        style={{
          border: "1px solid var(--border)",
          color: "var(--muted)",
          background: "var(--background)",
        }}
      >
        <option value="">Ungrouped</option>
        {groupOptions.map((g) => (
          <option key={g.id} value={g.id}>
            {"\u00A0\u00A0".repeat(Math.max(0, g.depth - 1))}
            {g.name}
          </option>
        ))}
      </select>
    </div>
  );
}
