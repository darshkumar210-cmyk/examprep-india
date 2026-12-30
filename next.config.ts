import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Ship the pre-built SQLite content file with every serverless function.
  outputFileTracingIncludes: {
    "/*": ["./data/examprep.db"],
  },
};

export default nextConfig;
