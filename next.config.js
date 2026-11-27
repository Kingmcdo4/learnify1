/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['192.168.1.35, juicy-koala-polo.ngrok-free.dev'], // your phone on the local network (development only)
  poweredByHeader: false,
  // these read files and use native code, so keep them out of the bundle
  serverExternalPackages: ['pdf-parse', 'pdfjs-dist', '@napi-rs/canvas', 'mammoth'],
  outputFileTracingRoot: process.cwd(),

  // Builds will not stop on a type error while you get the first deploy live.
  // Run `npm run typecheck`, fix anything it lists, then change this to false.
  typescript: { ignoreBuildErrors: true },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }];
  },
};

module.exports = nextConfig;
