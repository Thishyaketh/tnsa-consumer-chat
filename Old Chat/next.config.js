/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,

  // Environment-specific configuration
  env: {
    CUSTOM_PORT: process.env.NODE_ENV === 'production' ? '5000' : '3001',
  },

  async rewrites() {
    return [
      {
        source: '/api/chat',
        destination: `${process.env.NEXT_PUBLIC_BACKEND_URL}/infer`,
      },
    ]
  },
  
  // Development-specific settings
  ...(process.env.NODE_ENV === 'development' && {
    typescript: {
      // Allow builds to continue even with TypeScript errors in development
      ignoreBuildErrors: false,
    },
    eslint: {
      // Allow builds to continue even with ESLint errors in development
      ignoreDuringBuilds: false,
    },
  }),
  
  // Production-specific settings
  ...(process.env.NODE_ENV === 'production' && {
    compress: true,
    poweredByHeader: false,
    generateEtags: true,
    typescript: {
      ignoreBuildErrors: false,
    },
    eslint: {
      ignoreDuringBuilds: false,
    },
  }),
}

module.exports = nextConfig