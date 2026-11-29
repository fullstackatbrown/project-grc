import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow loading images from the CMS
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.cosmicjs.com",
      },
      {
        protocol: "https",
	hostname: "imgix.cosmicjs.com",
      },
    ],
  },
};

export default nextConfig;


