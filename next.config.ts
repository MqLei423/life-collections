import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // OAuth profile pictures (Google, GitHub), served via the image optimizer
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default nextConfig;
