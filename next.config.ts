import type { NextConfig } from 'next';

// Static export for Cloudflare (Workers static assets / Pages). No server features,
// no image optimizer: images are plain <img> tags pointing at /public/assets.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
