import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  allowedDevOrigins: ["mlosme2bfx-3000.agent37.app"],
  // Ship the pre-built SQLite content file with every serverless function.
  outputFileTracingIncludes: {
    "/*": ["./data/examprep.db"],
  },
};

export default nextConfig;
