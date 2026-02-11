import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  async rewrites() {
    return [
      {
        source: '/api/openclaw/:path*',
        destination: `${process.env.NEXT_PUBLIC_OPENCLAW_GATEWAY_URL || 'http://localhost:18789'}/:path*`,
      },
    ]
  },
}

export default nextConfig
