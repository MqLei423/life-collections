import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { FieldDef } from "@/types/collection";
import type { MapPoint } from "@/types/map";
import MapClient from "@/components/MapClient";

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  const { collection: collectionParam } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const collections = await prisma.collection.findMany({
    where: { userId },
    include: { entries: true },
  });

  const groups = await prisma.group.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, parentId: true },
  });

  // Walk every collection's schema for location fields, then pull coords
  const points: MapPoint[] = [];
  for (const col of collections) {
    const fields = col.fieldSchema as unknown as FieldDef[];
    const locationFields = fields.filter((f) => f.type === "location");
    if (locationFields.length === 0) continue;

    for (const entry of col.entries) {
      const data = entry.data as Record<string, unknown>;
      for (const lf of locationFields) {
        const v = data[lf.key] as
          | { label?: string; lat?: number; lng?: number }
          | undefined;
        if (v && typeof v.lat === "number" && typeof v.lng === "number") {
          points.push({
            id: `${entry.id}:${lf.key}`,
            lat: v.lat,
            lng: v.lng,
            label: v.label ?? col.name,
            collectionId: col.id,
            collectionName: col.name,
            groupId: col.groupId,
          });
        }
      }
    }
  }

  // Only honour ?collection= if it is one of this user's collections
  const focusCol = collections.find((c) => c.id === collectionParam);
  const focusCollection = focusCol
    ? { id: focusCol.id, name: focusCol.name }
    : null;

  return (
    <div className="h-[calc(100vh-3.5rem)] relative">
        <MapClient
          key={focusCollection?.id ?? "all"}
          points={points}
          groups={groups}
          focusCollection={focusCollection}
        />
    </div>
  );
}