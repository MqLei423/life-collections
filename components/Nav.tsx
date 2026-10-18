import Link from "next/link";
import { auth } from "@/auth";
import { logout } from "@/app/actions/auth";

export default async function Nav() {
  const session = await auth();
  const user = session?.user;

  return (
    <nav
      className="backdrop-blur sticky top-0 z-10"
      style={{
        background: "color-mix(in srgb, var(--card) 80%, transparent)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/collections" className="font-display text-lg font-semibold" style={{ color: "var(--foreground)" }}>
          <span style={{ color: "var(--accent)" }}>●</span> Life Collections
        </Link>

        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/map"
              className="nav-link"
              style={{ color: "var(--muted)" }}
            >
              Map
            </Link>
            <Link
              href="/collections"
              className="nav-link"
              style={{ color: "var(--muted)" }}
            >
              Collections
            </Link>
            <div className="relative group">
              <button
                type="button"
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt=""
                    className="w-7 h-7 rounded-full"
                  />
                ) : (
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium"
                    style={{ background: "var(--accent-soft)", color: "var(--accent-hover)" }}
                  >
                    {user.name?.[0]?.toUpperCase() ?? "?"}
                  </span>
                )}
                <span className="text-sm" style={{ color: "var(--foreground)" }}>{user.name}</span>
              </button>

              {/* pt-2 bridges the gap so the menu stays open while the cursor moves down */}
              <div
                role="menu"
                className="absolute right-0 top-full pt-2 invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity duration-150"
              >
                <div
                  className="w-40 rounded-lg py-1 shadow-lg"
                  style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                >
                  <Link
                    href="/settings"
                    role="menuitem"
                    className="nav-menu-item block w-full text-left px-3 py-2 text-sm"
                  >
                    Settings
                  </Link>
                  <form action={logout}>
                    <button
                      type="submit"
                      role="menuitem"
                      className="nav-menu-item block w-full text-left px-3 py-2 text-sm"
                    >
                      Sign out
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </nav>
  );
}