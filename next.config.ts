import type { NextConfig } from "next";

import { assertVercelBuildEnv } from "./src/lib/env";
import { PHOTO_HOST } from "./src/lib/photo";

// Next passes the phase as an argument. NEXT_PHASE is not set yet when this
// file loads.
const nextConfig = (phase: string): NextConfig => {
  assertVercelBuildEnv({ ...process.env, NEXT_PHASE: phase });
  return {
    images: {
      remotePatterns: [{ protocol: "https", hostname: `*.${PHOTO_HOST}` }],
    },
    // The share images read these files by a path the build cannot follow.
    outputFileTracingIncludes: {
      "/share/**": ["./public/images/properties/**/*", "./src/assets/fonts/*"],
    },
  };
};

export default nextConfig;
