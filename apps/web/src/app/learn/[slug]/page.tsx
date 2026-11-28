import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { api } from '@/lib/api';
import CourseClient from './CourseClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await api<any>(`/courses/${slug}`);
  return d ? { title: d.course.title, description: d.course.subtitle } : {};
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await api<any>(`/courses/${slug}`, { revalidate: 20 });
  if (!d) notFound();
  const ld = { '@context': 'https://schema.org', '@type': 'Course', name: d.course.title, description: d.course.description, provider: { '@type': 'Organization', name: 'Zenzicly' } };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><CourseClient slug={slug} initial={d} /></>);
}
