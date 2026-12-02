import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Standalone server build (NOT static export) — API routes proxy STT/TTS/LLM so keys stay server-side.
  output: 'standalone',
  devIndicators: false,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
