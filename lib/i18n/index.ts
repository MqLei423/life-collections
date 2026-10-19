import type { Locale } from "@/lib/locale";
import en, { type MessageKey, type Messages } from "./messages/en";
import zhCN from "./messages/zh-CN";

export type { MessageKey };

export type TranslateVars = Record<string, string | number>;
export type Translate = (key: MessageKey, vars?: TranslateVars) => string;

const catalogs: Record<Locale, Messages> = {
  en,
  "zh-CN": zhCN,
};

export function createTranslator(locale: Locale): Translate {
  const messages = catalogs[locale];
  return (key, vars) => {
    const template = messages[key] ?? en[key];
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in vars ? String(vars[name]) : match
    );
  };
}
