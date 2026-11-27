import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/library', '/study', '/upload', '/review', '/progress', '/rewards', '/profile', '/settings', '/onboarding', '/plans'] } };
}
