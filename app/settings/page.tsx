import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { logout } from "@/app/actions/auth";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSelect from "@/components/LanguageSelect";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const user = session.user;

  const savedLocale = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(savedLocale) ? savedLocale : DEFAULT_LOCALE;

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1
        className="font-display text-3xl font-semibold mb-8"
        style={{ color: "var(--foreground)" }}
      >
        Settings
      </h1>

      <section
        className="rounded-xl p-6 mb-6"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <h2 className="font-display text-lg font-semibold mb-4">Account</h2>
        <div className="flex items-center gap-4">
          {user.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="w-12 h-12 rounded-full" />
          )}
          <div>
            <p className="font-medium">{user.name}</p>
            {user.email && (
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                {user.email}
              </p>
            )}
          </div>
        </div>
      </section>

      <section
        className="rounded-xl p-6 mb-6"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <h2 className="font-display text-lg font-semibold mb-4">Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Dark mode</p>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Switch between light and dark themes.
            </p>
          </div>
          <ThemeToggle />
        </div>
      </section>

      <section
        className="rounded-xl p-6 mb-10"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <h2 className="font-display text-lg font-semibold mb-4">Language</h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium">Display language</p>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Choose the language used across the app.
            </p>
          </div>
          <LanguageSelect initial={locale} />
        </div>
      </section>

      <form action={logout}>
        <button type="submit" className="btn-ghost w-full">
          Sign out
        </button>
      </form>
    </div>
  );
}
