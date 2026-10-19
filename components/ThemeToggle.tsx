"use client";

import { useTheme } from "@/lib/useTheme";
import { useT } from "@/lib/i18n/client";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const t = useT();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={t("settings.darkMode")}
      onClick={toggleTheme}
      className="theme-toggle"
      data-on={isDark}
    >
      <span className="theme-toggle-thumb" />
    </button>
  );
}
