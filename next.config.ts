import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["westhors.dentin.cloud"],
  },
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://westhors.dentin.cloud/api/:path*', // عنوان الـ backend
      },
    ]
  },
};

export default nextConfig;
