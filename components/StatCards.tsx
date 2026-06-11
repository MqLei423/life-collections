import type { StatCard } from "@/lib/stats";

export default function StatCards({ stats }: { stats: StatCard[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {stats.map((s, i) => (
        <div key={i} className="bg-white border rounded-xl p-4">
          <div className="text-xs uppercase tracking-wide text-gray-500">
            {s.label}
          </div>
          <div className="text-2xl font-bold mt-1">{s.value}</div>
          {s.hint && (
            <div className="text-xs text-gray-400 mt-1 truncate">{s.hint}</div>
          )}
        </div>
      ))}
    </div>
  );
}