import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
        pathname: "/**",
      },
    ],
    // Next 16's optimizer blocks upstreams that resolve to private IPs
    // (SSRF guard) even when whitelisted above. Skip optimization in dev so
    // localhost MinIO avatars load. Production should point at a real host.
    unoptimized: process.env.NODE_ENV !== "production",
  },
};

export default nextConfig;
