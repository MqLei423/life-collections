"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LOCALES, LOCALE_COOKIE, isLocale } from "@/lib/locale";
import { useLocale, useT } from "@/lib/i18n/client";

export default function LanguageSelect() {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();
  const [pending, startTransition] = useTransition();
  // Show the new choice immediately; the context catches up once the refresh lands
  const [shownLocale, setShownLocale] = useOptimistic(locale);

  function handleChange(value: string) {
    if (!isLocale(value)) return;
    // One year; SameSite=Lax is enough since it's only read on same-site requests
    document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    // Re-render server components (and the layout's I18nProvider) with the new cookie
    startTransition(() => {
      setShownLocale(value);
      router.refresh();
    });
  }

  return (
    <select
      aria-label={t("settings.displayLanguage")}
      value={shownLocale}
      disabled={pending}
      onChange={(e) => handleChange(e.target.value)}
      className="px-3 py-1.5 text-sm disabled:opacity-60"
    >
      {LOCALES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
