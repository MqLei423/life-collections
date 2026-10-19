"use client";

import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, type Locale } from "@/lib/locale";
import { createTranslator } from "@/lib/i18n";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

// The root layout reads the locale cookie and passes it down, so client
// components render in the same language as the server on first paint.
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function useT() {
  const locale = useLocale();
  return useMemo(() => createTranslator(locale), [locale]);
}
