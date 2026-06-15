"use client";

import dynamic from "next/dynamic";
import type { MapPoint } from "@/types/map";

// Leaflet needs the browser — never SSR it
const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <span style={{ color: "var(--muted)" }}>Loading map…</span>
    </div>
  ),
});

export default function MapClient({ points }: { points: MapPoint[] }) {
  return <MapView points={points} />;
}