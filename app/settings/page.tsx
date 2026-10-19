import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { logout } from "@/app/actions/auth";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSelect from "@/components/LanguageSelect";
import Avatar from "@/components/Avatar";
import { getT } from "@/lib/i18n/server";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const user = session.user;
  const t = await getT();

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1
        className="font-display text-3xl font-semibold mb-8"
        style={{ color: "var(--foreground)" }}
      >
        {t("settings.title")}
      </h1>

      <section
        className="rounded-xl p-6 mb-6"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <h2 className="font-display text-lg font-semibold mb-4">{t("settings.account")}</h2>
        <div className="flex items-center gap-4">
          <Avatar src={user.image} name={user.name} size={48} />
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
        <h2 className="font-display text-lg font-semibold mb-4">{t("settings.appearance")}</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">{t("settings.darkMode")}</p>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              {t("settings.darkModeHint")}
            </p>
          </div>
          <ThemeToggle />
        </div>
      </section>

      <section
        className="rounded-xl p-6 mb-10"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <h2 className="font-display text-lg font-semibold mb-4">{t("settings.language")}</h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium">{t("settings.displayLanguage")}</p>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              {t("settings.languageHint")}
            </p>
          </div>
          <LanguageSelect />
        </div>
      </section>

      <form action={logout}>
        <button type="submit" className="btn-ghost w-full">
          {t("nav.signOut")}
        </button>
      </form>
    </div>
  );
}
