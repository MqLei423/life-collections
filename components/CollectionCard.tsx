"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gradientFor } from "@/lib/gradient";
import { moveCollection } from "@/app/actions/groups";
import { useT } from "@/lib/i18n/client";

interface Props {
  collection: {
    id: string;
    name: string;
    groupId: string | null;
    entryCount: number;
    fieldCount: number;
    coverImageUrl: string | null;
  };
  groupOptions: { id: string; name: string; depth: number }[];
}

export default function CollectionCard({ collection, groupOptions }: Props) {
  const router = useRouter();
  const t = useT();
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setActionsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    setActionsOpen(false);
    router.refresh();
  }

  return (
    <div
      className="collection-card group bg-[var(--card)] rounded-2xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
      style={{ border: "1px solid var(--border)" }}
    >
      <Link href={`/collections/${collection.id}`} className="block">
        {collection.coverImageUrl ? (
          <div className="w-full aspect-[2.4/1] rounded-xl mb-4 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={collection.coverImageUrl}
              alt={collection.name}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div
            className={`w-full aspect-[2.4/1] rounded-xl bg-gradient-to-br ${gradientFor(
              collection.name
            )} flex items-center justify-center mb-4`}
          >
            <span className="text-4xl text-white font-bold drop-shadow">
              {collection.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <h2
          className="collection-name font-medium"
          style={{ color: "var(--foreground)" }}
        >
          {collection.name}
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
          {t("collections.cardMeta", {
            entries: collection.entryCount,
            fields: collection.fieldCount,
          })}
        </p>
      </Link>

      <div className="relative mt-4 flex justify-end" ref={actionsRef}>
        <button
          onClick={() => setActionsOpen((open) => !open)}
          className="w-8 h-8 rounded-md cursor-pointer hover:bg-[var(--hover-overlay)] transition-colors flex items-center justify-center text-lg leading-none"
          style={{ color: "var(--muted)" }}
          aria-label={t("common.showActionsFor", { name: collection.name })}
          title={t("collections.moveCollection")}
        >
          ...
        </button>

        {actionsOpen && (
          <div
            className="absolute right-0 top-9 z-10 w-52 rounded-lg bg-[var(--card)] p-3 shadow-lg"
            style={{ border: "1px solid var(--border)" }}
          >
            <select
              value={collection.groupId ?? ""}
              onChange={handleMove}
              className="w-full text-xs rounded px-2 py-1.5"
              style={{
                border: "1px solid var(--border)",
                color: "var(--muted)",
                background: "var(--background)",
              }}
            >
              <option value="">{t("common.ungrouped")}</option>
              {groupOptions.map((g) => (
                <option key={g.id} value={g.id}>
                  {"\u00A0\u00A0".repeat(Math.max(0, g.depth - 1))}
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
