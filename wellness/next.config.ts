import type { NextConfig } from "next";

// Static export: the prototype runs entirely in the browser with no server.
// Swap to a server build when real auth / storage services are connected.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  agentRules: false,
};

export default nextConfig;
