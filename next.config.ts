import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  // Bundle the private PDF library with the routes that read it when deployed.
  outputFileTracingIncludes: {
    "/api/pdf/[...path]": ["./private/**/*"],
    "/resources": ["./private/**/*"],
  },
};

export default nextConfig;