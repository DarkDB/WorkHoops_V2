/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Las fuentes de la imagen al compartir se leen con fs: hay que decirle a
    // Vercel que las empaquete con la funcion.
    outputFileTracingIncludes: {
      '/talento/perfiles/[id]/opengraph-image': ['./lib/og-fonts/**/*'],
    },
  },
  images: {
    domains: [
      'images.unsplash.com',
      'images.pexels.com',
      'workhoops-uploads.s3.eu-west-1.amazonaws.com',
      'lh3.googleusercontent.com', // Google OAuth avatars
      'avatars.githubusercontent.com', // GitHub avatars (if needed)
    ],
  },
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ]
  },
  // Enable source maps in production for better error tracking
  productionBrowserSourceMaps: true,
}

module.exports = nextConfig