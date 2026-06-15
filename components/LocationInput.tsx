"use client";

import { useState, useRef, useEffect } from "react";
import type { LocationValue } from "@/types/collection";

interface Suggestion {
  label: string;
  context: string;
  lat: number;
  lng: number;
}

export default function LocationInput({
  value,
  onChange,
}: {
  value: LocationValue | undefined;
  onChange: (v: LocationValue | null) => void;
}) {
  const [query, setQuery] = useState(value?.label ?? "");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  useEffect(() => {
    setQuery(value?.label ?? "");
  }, [value?.label]);

  function handleInput(text: string) {
    setQuery(text);
    onChange(null); // typing invalidates a previously picked location
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.trim().length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(() => search(text), 300);
  }

  async function search(text: string) {
    if (!token) return;
    setLoading(true);
    try {
      const url =
        `https://api.mapbox.com/search/searchbox/v1/forward` +
        `?q=${encodeURIComponent(text)}&limit=5&access_token=${token}`;
      const res = await fetch(url);
      const data = await res.json();
      // --- Parse Search Box forward response (GeoJSON features) ---
      const features = (data.features ?? []) as any[];
      const mapped: Suggestion[] = features
        .filter((f) => f.geometry?.coordinates)
        .map((f) => ({
          label: f.properties?.name ?? text,
          context:
            f.properties?.place_formatted ??
            f.properties?.full_address ??
            "",
          lng: f.geometry.coordinates[0],
          lat: f.geometry.coordinates[1],
        }));
      setResults(mapped);
      setOpen(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function pick(s: Suggestion) {
    onChange({ label: s.label, lat: s.lat, lng: s.lng });
    setQuery(s.label);
    setOpen(false);
    setResults([]);
  }

  return (
    <div className="relative">
      <input
        className="mt-1 rounded px-3 py-2 w-full"
        style={{ border: "1px solid var(--border)" }}
        placeholder="Search a place…"
        value={query}
        onChange={(e) => handleInput(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
      />

      {value && (
        <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
          📍 {value.lat.toFixed(4)}, {value.lng.toFixed(4)}
        </div>
      )}

      {open && results.length > 0 && (
        <ul
          className="absolute z-20 mt-1 w-full bg-white rounded-lg shadow-lg overflow-hidden"
          style={{ border: "1px solid var(--border)" }}
        >
          {results.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => pick(s)}
                className="w-full text-left px-3 py-2 cursor-pointer hover:bg-gray-50"
              >
                <div className="text-sm" style={{ color: "var(--foreground)" }}>
                  {s.label}
                </div>
                {s.context && (
                  <div className="text-xs" style={{ color: "var(--muted)" }}>
                    {s.context}
                  </div>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {loading && (
        <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
          Searching…
        </div>
      )}
    </div>
  );
}