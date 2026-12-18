import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: [
    '*.run.app',
    '*.googleusercontent.com',
    'localhost',
    '127.0.0.1',
  ],
};

export default nextConfig;
