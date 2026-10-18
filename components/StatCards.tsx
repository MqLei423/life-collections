import type { StatCard } from "@/lib/stats";

export default function StatCards({ stats }: { stats: StatCard[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {stats.map((s, i) => (
        <div key={i} className="bg-[var(--card)] rounded-xl p-4" style={{ border: "1px solid var(--border)" }}>
          <div className="text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            {s.label}
          </div>
          <div className="font-display text-3xl font-semibold mt-1" style={{ color: "var(--foreground)" }}>{s.value}</div>
          {s.hint && (
            <div className="text-xs mt-1 truncate" style={{ color: "var(--muted)" }}>{s.hint}</div>
          )}
        </div>
      ))}
    </div>
  );
}