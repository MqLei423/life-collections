"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createGroup } from "@/app/actions/groups";
import { useT } from "@/lib/i18n/client";

export default function GroupManager() {
  const router = useRouter();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleCreate() {
    if (!name.trim()) return;
    await createGroup({ name });
    setName("");
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="btn-ghost cursor-pointer"
      >
        {t("collections.newGroup")}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-64 bg-[var(--card)] rounded-xl shadow-lg p-4 z-20"
          style={{ border: "1px solid var(--border)" }}
        >
          <div className="flex gap-2 mb-3">
            <input
              className="rounded px-2 py-1 text-sm flex-1 min-w-0"
              style={{ border: "1px solid var(--border)" }}
              placeholder={t("collections.groupNamePlaceholder")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
            <button
              onClick={handleCreate}
              className="text-white rounded px-3 py-1 text-sm shrink-0 cursor-pointer"
              style={{ background: "var(--accent)" }}
            >
              {t("common.add")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
