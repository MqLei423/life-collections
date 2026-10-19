"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/client";

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const t = useT();

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 400);
    }
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="btn-fab fixed bottom-6 right-6 z-50"
      aria-label={t("common.backToTop")}
      title={t("common.backToTop")}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M4 10L8 6L12 10"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
