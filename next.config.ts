import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // BEGIN STEP 5: public game media caching
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [
      {
        source: "/games/:game/:asset(.*\\.(?:png|jpg|jpeg|webp|avif|gif|svg|ico|mp3|ogg|wav|m4a|aac|opus|mp4|webm|glb|gltf|ktx2))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=900, must-revalidate",
          },
        ],
      },
    ];
  },
  // END STEP 5: public game media caching
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  allowedDevOrigins: ["192.168.0.174"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  distDir:
    process.env.NODE_ENV === "development"
      ? ".next-dev"
      : ".next",
};

export default nextConfig;
