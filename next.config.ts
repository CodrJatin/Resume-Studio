import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dashboard now lives in the sidebar; keep old links working.
  async redirects() {
    return [{ source: "/dashboard", destination: "/", permanent: true }];
  },
};

export default nextConfig;
