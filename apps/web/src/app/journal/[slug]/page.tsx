import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { api, money } from '@/lib/api';
import GemIcon from '@/components/GemIcon';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await api<any>(`/articles/${slug}`);
  return d ? { title: d.article.title, description: d.article.excerpt } : {};
}

export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await api<any>(`/articles/${slug}`, { revalidate: 60 });
  if (!d) notFound();
  const { article: a, gems } = d;
  const blocks = a.body.split('\n\n');
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, datePublished: a.published_at, publisher: { '@type': 'Organization', name: 'Zenzicly' } };
  return (
    <div className="wrap pt-32 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Link href="/journal" className="text-[13px] text-dim hover:text-ink">&larr; Journal</Link>
      <div className="eyebrow mt-6">{a.tag}{a.planet ? ` · ${a.planet}` : ''}</div>
      <h1 className="display text-[clamp(38px,6vw,88px)] mt-3 max-w-[18ch]">{a.title}</h1>
      <div className="prose-z measure mt-10">
        {blocks.map((b: string, i: number) => (b.startsWith('## ') ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>))}
      </div>
      {gems.length > 0 && (
        <section className="mt-16">
          <h2 className="eyebrow mb-4">Related stones in stock</h2>
          <div className="grid gap-5 sm:grid-cols-3">{gems.map((g: any) => <Link key={g.slug} href={`/gems/${g.slug}`} className="glass block p-5 text-center"><div className="grid h-28 place-items-center"><GemIcon hex={g.hex} size={90} /></div><div className="mt-2 text-[15px]">{g.title}</div><div className="mono text-dim">{money(g.price_usd)}</div></Link>)}</div>
        </section>
      )}
      <p className="mt-14 text-[13px] text-dim measure">Zenzicly content is for reflection and education. It is not medical, legal or financial advice and promises no outcome.</p>
    </div>
  );
}
