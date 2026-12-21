import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 375, 420, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/shop/the-bow-slide-pam', destination: '/shop/the-bow-thong-flat', permanent: false },
      { source: '/shop/the-ring-slide-pam', destination: '/shop/the-burgundy-cutout-flat', permanent: false },
      { source: '/shop/the-twist-slide-pam', destination: '/shop/the-twist-thong-platform', permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: '/collection', destination: '/shop' },
      { source: '/atelier', destination: '/story' },
      { source: '/cart', destination: '/bag' },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
