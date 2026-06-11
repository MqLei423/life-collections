import Link from "next/link";

export default function Nav() {
  return (
    <nav className="sticky top-0 z-10 backdrop-blur" style={{ borderBottom: "1px solid var(--border)", background: "color-mix(in srgb, var(--background) 90%, transparent)" }}>
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/collections" className="font-semibold tracking-tight" style={{ color: "var(--foreground)" }}>
          <span style={{ color: "var(--accent)" }}>●</span> Life Collections
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link
            href="/collections"
            className="transition-colors"
            style={{ color: "var(--muted)" }}
          >
            Collections
          </Link>
        </div>
      </div>
    </nav>
  );
}