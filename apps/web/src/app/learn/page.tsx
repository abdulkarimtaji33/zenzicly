import Link from 'next/link';
import type { Metadata } from 'next';
import { api, money } from '@/lib/api';
import Constellation from '@/components/Constellation';
import { Reveal } from '@/components/ui';
import { SHAPES, SCIENCE_LABEL } from '@/lib/constellations';

export const metadata: Metadata = { title: 'The Academy', description: 'Courses in Vedic astrology, numerology, tarot, palmistry, vastu and gemology. Each course is a constellation you draw as you learn.' };
export const dynamic = 'force-dynamic';

export default async function Learn({ searchParams }: { searchParams: Promise<{ science?: string }> }) {
  const { science } = await searchParams;
  const all = (await api<any[]>('/courses', { revalidate: 30 })) || [];
  const list = science ? all.filter((c) => c.science === science) : all;
  const sciences = [...new Set(all.map((c) => c.science))];
  return (
    <div className="wrap pt-32 pb-10">
      <div className="eyebrow mb-4">The Academy</div>
      <h1 className="display text-[clamp(44px,7.5vw,112px)] max-w-[13ch]">Learn the sky, <em>star by star</em>.</h1>
      <p className="mt-5 max-w-xl text-dim">Short lessons, honest teaching, a quiz at the end of each course and a certificate you can verify. Every lesson you finish lights a star.</p>
      <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter by science">
        <Link href="/learn" className={'chip ' + (!science ? 'on' : '')}>All</Link>
        {sciences.map((s) => <Link key={s} href={`/learn?science=${s}`} className={'chip ' + (science === s ? 'on' : '')}>{SCIENCE_LABEL[s] || s}</Link>)}
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c, i) => (
          <Reveal key={c.slug} delay={(i % 3) * 0.08}>
            <Link href={`/learn/${c.slug}`} className="glass frame group block p-7 h-full">
              <Constellation stars={(SHAPES[c.constellation] || SHAPES.leo).slice(0, c.lesson_count).map(([x, y]) => ({ x, y, done: true }))} mini label={c.title} />
              <div className="eyebrow mt-4 !text-[10px]">{SCIENCE_LABEL[c.science] || c.science} &middot; {c.level}</div>
              <h2 className="display text-3xl mt-1">{c.title}</h2>
              <p className="text-dim text-[14.5px] mt-2">{c.subtitle}</p>
              <div className="mt-5 flex items-center justify-between mono text-[13px] text-dim"><span>{c.lesson_count} lessons &middot; {c.minutes} min</span><span className="text-ink text-[17px]">{Number(c.price_usd) ? money(c.price_usd) : 'Free'}</span></div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
