/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["westhors.dentin.cloud"],
  },
  experimental: {
    proxyClientMaxBodySize: '50mb', // Increase limit for uploads
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://westhors.dentin.cloud/api/:path*',
      },
    ]
  },
};

export default nextConfig;