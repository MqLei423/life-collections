import Link from "next/link";

export default function Nav() {
  return (
    <nav className="border-b bg-white/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/collections" className="font-bold tracking-tight">
          <span style={{ color: "var(--accent)" }}>●</span> Life Collections
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link
            href="/collections"
            className="text-gray-600 hover:text-black transition-colors"
          >
            Collections
          </Link>
          {/* Stats / Map links will go here in later days */}
        </div>
      </div>
    </nav>
  );
}