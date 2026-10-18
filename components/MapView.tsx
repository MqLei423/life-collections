"use client";

import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import type { MapPoint } from "@/types/map";

// Auto-fit the view to all points
function FitBounds({ points }: { points: MapPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    const bounds = L.latLngBounds(
      points.map((p) => [p.lat, p.lng] as [number, number])
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
  }, [points, map]);
  return null;
}

// Web Mercator hard limits — no grey poles, no map copies left/right
const WORLD_BOUNDS: [[number, number], [number, number]] = [
  [-85.051129, -180],
  [85.051129, 180],
];

export default function MapView({ points }: { points: MapPoint[] }) {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={3}
      minZoom={2}
      maxBounds={WORLD_BOUNDS}
      maxBoundsViscosity={1.0}
      scrollWheelZoom
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        noWrap
      />

      {points.map((p) => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={7}
          pathOptions={{
            color: "#0d9488",
            fillColor: "#0d9488",
            fillOpacity: 0.7,
            weight: 2,
          }}
        >
          <Popup>
            <div style={{ minWidth: 120 }}>
              <div style={{ fontWeight: 600 }}>{p.label}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                {p.collectionName}
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}

      <FitBounds points={points} />
    </MapContainer>
  );
}