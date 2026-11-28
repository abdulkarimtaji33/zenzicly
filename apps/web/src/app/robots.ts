import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/me', '/checkout', '/api/'] }], sitemap: (process.env.PUBLIC_URL || 'https://zenzicly.com') + '/sitemap.xml' };
}
