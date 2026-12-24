import type { NextConfig } from 'next';
// Standard Next.js deployment for Vercel and future API routes.
const config: NextConfig = { reactStrictMode: true, poweredByHeader: false, trailingSlash: true, images: { unoptimized: true } };
export default config;
