import type { MetadataRoute } from 'next';
import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';
const base = process.env.PUBLIC_URL || 'https://zenzicly.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [gems, courses, articles] = await Promise.all([api<any[]>('/gems'), api<any[]>('/courses'), api<any[]>('/articles')]);
  const fixed = ['', '/sky', '/chart', '/gems', '/learn', '/consult', '/journal', '/tarot', '/shop', '/about', '/privacy', '/terms'].map((p) => ({ url: base + p, changeFrequency: 'weekly' as const }));
  return [
    ...fixed,
    ...(gems || []).map((g) => ({ url: `${base}/gems/${g.slug}` })),
    ...(courses || []).map((c) => ({ url: `${base}/learn/${c.slug}` })),
    ...(articles || []).map((a) => ({ url: `${base}/journal/${a.slug}` })),
  ];
}
