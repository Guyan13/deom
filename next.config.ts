import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export', // This enables static export
  trailingSlash: true, // Optional: adds trailing slashes to URLs
};

export default nextConfig;
