"use client";

import { useState } from "react";
import { LOCALES, LOCALE_COOKIE, isLocale, type Locale } from "@/lib/locale";

export default function LanguageSelect({ initial }: { initial: Locale }) {
  const [locale, setLocale] = useState<Locale>(initial);

  function handleChange(value: string) {
    if (!isLocale(value)) return;
    setLocale(value);
    // One year; SameSite=Lax is enough since it's only read on same-site requests
    document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <select
      aria-label="Language"
      value={locale}
      onChange={(e) => handleChange(e.target.value)}
      className="px-3 py-1.5 text-sm"
    >
      {LOCALES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
