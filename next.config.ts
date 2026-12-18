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
    // The curriculum engine matches lessons to real library PDFs.
    "/api/curriculum/generate-step": ["./private/**/*"],
  },
};

export default nextConfig;