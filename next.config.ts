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
  };
};

export default nextConfig;
