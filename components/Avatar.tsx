"use client";

import Image from "next/image";
import { useState } from "react";

// Avatars go through next/image so the server fetches and caches them once.
// Hotlinking lh3.googleusercontent.com directly from the browser gets rate-limited (HTTP 429).
export default function Avatar({
  src,
  name,
  size,
}: {
  src: string | null | undefined;
  name: string | null | undefined;
  size: number;
}) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        className="rounded-full shrink-0"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className="rounded-full shrink-0 flex items-center justify-center font-medium"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: "var(--accent-soft)",
        color: "var(--accent-hover)",
      }}
    >
      {name?.trim()[0]?.toUpperCase() ?? "?"}
    </span>
  );
}
