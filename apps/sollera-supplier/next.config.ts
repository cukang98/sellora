import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sollera/shared", "@sollera/api-client"],
};

export default nextConfig;
