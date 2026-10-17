import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A second copy of the app (e.g. a preview) can set NEXT_DIST_DIR so it doesn't share the .next build folder.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
