import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sellora/shared", "@sellora/api-client"],
};

export default nextConfig;
