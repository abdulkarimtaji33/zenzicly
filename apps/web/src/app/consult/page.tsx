import Link from 'next/link';
import type { Metadata } from 'next';
import { api, money } from '@/lib/api';
import { Reveal } from '@/components/ui';

export const metadata: Metadata = { title: 'Consult an astrologer', description: 'One-to-one video consultations with Vedic astrologers, tarot and numerology readers. Your chart is attached automatically.' };
export const dynamic = 'force-dynamic';

export default async function Consult() {
  const list = (await api<any[]>('/astrologers', { revalidate: 30 })) || [];
  return (
    <div className="wrap pt-32 pb-10">
      <div className="eyebrow mb-4">Consult</div>
      <h1 className="display text-[clamp(44px,7.5vw,112px)] max-w-[14ch]">Talk to someone who has <em>read</em> a thousand skies.</h1>
      <p className="mt-5 max-w-xl text-dim">Book a private video session. Times are shown in your own timezone, and your saved chart goes to the astrologer automatically.</p>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {list.map((a, i) => {
          const sp: string[] = typeof a.specialties === 'string' ? JSON.parse(a.specialties) : a.specialties;
          return (
            <Reveal key={a.slug} delay={i * 0.08}>
              <Link href={`/consult/${a.slug}`} className="glass frame group flex h-full flex-col justify-between p-7">
                <div>
                  <div className="grid h-20 w-20 place-items-center rounded-full border border-[var(--line)] display text-4xl text-accent" style={{ background: 'radial-gradient(circle at 30% 25%, var(--gold-glow), transparent)' }}>{a.name[0]}</div>
                  <h2 className="display text-3xl mt-5">{a.name}</h2>
                  <p className="text-dim text-[14.5px] mt-2">{a.headline}</p>
                  <div className="mt-4 flex flex-wrap gap-2">{sp.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                </div>
                <div className="mt-6 flex items-center justify-between mono text-[13px]"><span className="text-accent">{'★'} {Number(a.rating).toFixed(1)}</span><span>{a.minutes} min &middot; <span className="text-[17px]">{money(a.price_usd)}</span></span></div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
