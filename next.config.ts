import type { NextConfig } from "next";
import { features } from "./src/config/features";

const nextConfig: NextConfig = {
  // Diet plans are switched off in src/config/features.ts: send old links to the consultation.
  // Temporary (307), so search engines keep the addresses for when plans come back.
  redirects: () => (features.dietPlans ? [] : [{ source: "/diet-plans/:path*", destination: "/book-consultation", permanent: false }]),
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
};

export default nextConfig;
