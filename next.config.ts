import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bottom-left would sit on the sidebar's GitHub link.
  devIndicators: { position: "bottom-right" },
  // The dashboard now lives in the sidebar; keep old links working.
  async redirects() {
    return [{ source: "/dashboard", destination: "/studio", permanent: true }];
  },
};

export default nextConfig;
