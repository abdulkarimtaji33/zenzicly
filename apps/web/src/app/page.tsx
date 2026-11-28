import Link from 'next/link';
import { api, money } from '@/lib/api';
import { FeaturedStone, HeroSky, Ticker, TodayStrip } from '@/components/HomeClient';
import { Reveal, Section } from '@/components/ui';
import Constellation from '@/components/Constellation';
import { SHAPES, SCIENCE_LABEL } from '@/lib/constellations';

export const dynamic = 'force-dynamic';

const DOORS = [
  { n: 'I', t: 'Know yourself', d: 'A free Vedic birth chart in seconds. Your rising sign, your dasha, and the numbers in your name.', href: '/chart', cta: 'Begin your chart' },
  { n: 'II', t: 'Gem atelier', d: 'One-of-a-kind certified stones, each with its treatment stated plainly. Matched to your chart by rules, not by guesswork.', href: '/gems', cta: 'Enter the atelier' },
  { n: 'III', t: 'The Academy', d: 'Astrology, numerology, tarot, palmistry, vastu and gemology. Every course is a constellation you draw as you learn.', href: '/learn', cta: 'Start learning' },
];

export default async function Home() {
  const d = await api<any>('/home', { revalidate: 20 });
  if (!d) return <div className="wrap pt-40 pb-40"><h1 className="display text-5xl">The observatory is warming up.</h1><p className="text-dim mt-4">Please try again in a moment.</p></div>;
  const star = d.gems[0];
  return (
    <>
      <HeroSky planets={d.sky.planets} time={d.sky.time} />

      <section className="wrap -mt-6 relative z-10"><Reveal><TodayStrip sky={d.sky} /></Reveal></section>

      <Section eyebrow="Three doors" title={<>One sky, <em>three</em> ways in.</>}>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {DOORS.map((o, i) => (
            <Reveal key={o.n} delay={i * 0.1}>
              <Link href={o.href} className="glass frame group flex min-h-[420px] flex-col justify-between p-8">
                <div className="display text-[96px] text-[var(--accent)] opacity-30 leading-none transition-opacity group-hover:opacity-80">{o.n}</div>
                <div>
                  <h3 className="display text-4xl mb-3">{o.t}</h3>
                  <p className="text-dim text-[15.5px]">{o.d}</p>
                  <div className="mt-6 text-accent text-[15px]">{o.cta} <span className="inline-block transition-transform group-hover:translate-x-1.5">{'→'}</span></div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {star && (
        <section className="wrap py-10">
          <div className="grid items-center gap-6 md:grid-cols-2">
            <div className="glass h-[420px] md:h-[560px] overflow-hidden"><FeaturedStone hex={star.hex} cut="oval" ior={1.77} /></div>
            <Reveal>
              <div className="eyebrow mb-4">Featured stone &middot; {star.sanskrit_name}</div>
              <h2 className="display text-[clamp(36px,5vw,72px)]">{star.title.split(',')[0]}</h2>
              <p className="mt-5 text-dim max-w-md">Real-time refraction, drag to turn it. Every stone ships with a laboratory report and a wearing ritual card chosen from the real sky.</p>
              <div className="mt-6 mono text-3xl">{money(star.price_usd)}</div>
              <div className="mt-8 flex gap-3"><Link href={`/gems/${star.slug}`} className="btn btn-gold">See this stone</Link><Link href="/gems" className="btn">All stones</Link></div>
            </Reveal>
          </div>
        </section>
      )}

      <Section eyebrow="The Academy" title={<>Every course is a <em>constellation</em>.</>}>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {d.courses.map((c: any, i: number) => {
            const pts = (SHAPES[c.constellation] || SHAPES.leo).map(([x, y]) => ({ x, y, done: true }));
            return (
              <Reveal key={c.slug} delay={(i % 3) * 0.08}>
                <Link href={`/learn/${c.slug}`} className="glass block p-6">
                  <Constellation stars={pts} mini label={c.title} />
                  <div className="eyebrow mt-3 !text-[10px]">{SCIENCE_LABEL[c.science] || c.science}</div>
                  <h3 className="display text-2xl mt-1">{c.title}</h3>
                  <p className="text-dim text-[14px] mt-1">{c.subtitle}</p>
                  <div className="mono mt-3 text-[13px]">{Number(c.price_usd) ? money(c.price_usd) : 'Free'}</div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Section>

      <section className="wrap py-10">
        <Reveal>
          <div className="glass frame relative overflow-hidden p-10 md:p-16 text-center">
            <div className="eyebrow mb-4">Your birth moment, one time</div>
            <h2 className="display text-[clamp(40px,7vw,104px)] mx-auto max-w-[14ch]">What was the sky doing when you <em>arrived</em>?</h2>
            <p className="mx-auto mt-5 max-w-lg text-dim">Enter your birth date, time and place. Watch your chart draw itself, and see which stones suit it and which to avoid.</p>
            <div className="mt-8"><Link href="/chart" className="btn btn-gold !px-9 !py-4 !text-base">Begin your chart</Link></div>
          </div>
        </Reveal>
      </section>

      <Section eyebrow="Journal" title={<>Read the <em>sky</em>, slowly.</>}>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {d.articles.map((a: any, i: number) => (
            <Reveal key={a.slug} delay={i * 0.08}>
              <Link href={`/journal/${a.slug}`} className="glass block p-7 h-full">
                <div className="eyebrow !text-[10px]">{a.tag}{a.planet ? ` · ${a.planet}` : ''}</div>
                <h3 className="display text-2xl mt-3">{a.title}</h3>
                <p className="text-dim text-[14.5px] mt-3 line-clamp-3">{a.excerpt}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      <section className="py-12"><Ticker items={d.testimonials} /></section>
    </>
  );
}
