import Link from "next/link";
import { auth } from "@/auth";
import { logout } from "@/app/actions/auth";

export default async function Nav() {
  const session = await auth();
  const user = session?.user;

  return (
    <nav
      className="bg-white/80 backdrop-blur sticky top-0 z-10"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/collections" className="font-bold tracking-tight">
          <span style={{ color: "var(--accent)" }}>●</span> Life Collections
        </Link>

        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/collections"
              className="transition-colors"
              style={{ color: "var(--muted)" }}
            >
              Collections
            </Link>
            <div className="flex items-center gap-2">
              {user.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt=""
                  className="w-7 h-7 rounded-full"
                />
              )}
              <span style={{ color: "var(--foreground)" }}>{user.name}</span>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="cursor-pointer transition-colors hover:text-black"
                style={{ color: "var(--muted)" }}
              >
                Sign out
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </nav>
  );
}