import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable static optimization where possible
  reactStrictMode: true,
  
  // For non-Vercel deployments
  output: 'standalone',
  
  // Optimize images from any domain
  images: {
    domains: [],
    // Enable blur placeholder
    minimumCacheTTL: 60,
  },
  
  // Enable SWC minification (default in Next.js 12+)
  // swcMinify is no longer needed as it's enabled by default
  
  // Configure headers for security
  async headers() {
    return [
      {
        // Apply these headers to all routes
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          }
        ]
      }
    ];
  },
  
  // Enable gzip compression
  compress: true,
  
  // Customize webpack configuration if needed
  webpack: (config, { dev, isServer }) => {
    // Only enable console.log in development
    if (!dev) {
      config.optimization.minimize = true;
    }
    return config;
  },
  
  // Configure redirects
  async redirects() {
    return [];
  }
};

export default nextConfig;
