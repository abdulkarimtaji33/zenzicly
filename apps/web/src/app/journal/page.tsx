import Link from 'next/link';
import type { Metadata } from 'next';
import { api } from '@/lib/api';
import { Reveal } from '@/components/ui';

export const metadata: Metadata = { title: 'Journal', description: 'Guides to the grahas, gemstones and the sciences of the sky.' };
export const dynamic = 'force-dynamic';

export default async function Journal() {
  const list = (await api<any[]>('/articles', { revalidate: 60 })) || [];
  return (
    <div className="wrap pt-32 pb-10">
      <div className="eyebrow mb-4">Journal</div>
      <h1 className="display text-[clamp(44px,7.5vw,112px)] max-w-[14ch]">Read the sky, <em>slowly</em>.</h1>
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((a, i) => (
          <Reveal key={a.slug} delay={(i % 3) * 0.07}>
            <Link href={`/journal/${a.slug}`} className="glass block p-7 h-full">
              <div className="eyebrow !text-[10px]">{a.tag}{a.planet ? ` · ${a.planet}` : ''}</div>
              <h2 className="display text-[26px] mt-3 leading-tight">{a.title}</h2>
              <p className="text-dim text-[14.5px] mt-3 line-clamp-3">{a.excerpt}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
