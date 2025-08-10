import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
    domains: ['localhost'],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/api/files/**',
      },
      {
        protocol: 'http',
        hostname: '*',
        port: '*',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: '*',
        port: '*',
        pathname: '**',
      }
    ],
  },
};

export default nextConfig;
