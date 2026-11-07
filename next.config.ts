import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow loading images from the CMS
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.cosmicjs.com",
      },
    ],
  },
};

export default nextConfig;


