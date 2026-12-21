import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  experimental: {
    // Admin photo uploads arrive already shrunk (~150-400 KB); 6 MB leaves room for big PNGs.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    // 75 for product photos; 92 for full-width hero and banner photos, which are only 1344px wide
    // and are shown edge to edge, so a second heavy compression made them look soft.
    qualities: [75, 92],
    formats: ["image/avif", "image/webp"],
    // Product photos uploaded in admin live in Supabase Storage.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // The old shop pages moved to /collections and /products (SPEC.md section 5).
  async redirects() {
    return [
      { source: "/shop", destination: "/collections/all", permanent: true },
      { source: "/shop/cross-body-bags", destination: "/collections/cross-body", permanent: true },
      { source: "/shop/:category", destination: "/collections/:category", permanent: true },
      { source: "/bag/:slug", destination: "/collections/all", permanent: false },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
