'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { Magnetic, MoonPhase, Glyph, PLANET_COLOR } from './ui';
import { useCapability, type SkyPlanet } from './LivingSky';

const LivingSky = dynamic(() => import('./LivingSky'), { ssr: false });
const GemStage = dynamic(() => import('./GemStage'), { ssr: false, loading: () => <div className="skeleton h-full w-full" /> });

export function HeroSky({ planets, time }: { planets: SkyPlanet[]; time: string }) {
  const capable = useCapability();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [hours, setHours] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setHours(v * 24));
  const fade = useTransform(scrollYProgress, [0, 0.35, 0.6], [1, 0.9, 0]);
  const lift = useTransform(scrollYProgress, [0, 0.6], [0, -80]);
  const dotLeft = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const t = new Date(new Date(time).getTime() + hours * 3600_000);
  const clock = t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <div ref={ref} style={{ height: capable ? '240vh' : '100svh' }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {capable && <div className="absolute inset-0"><LivingSky planets={planets} time={time} hours={hours} /></div>}
        {!capable && (
          <svg aria-hidden viewBox="0 0 800 800" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[130vmin] opacity-40 ink" fill="none" stroke="var(--accent)" strokeWidth="0.8" style={{ ['--len' as never]: 3000 }}>
            <circle cx="400" cy="400" r="380" /><ellipse cx="400" cy="400" rx="380" ry="150" transform="rotate(-23 400 400)" /><circle cx="400" cy="400" r="260" opacity=".4" />
          </svg>
        )}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(70% 60% at 50% 45%, transparent 0%, var(--void) 100%)', opacity: 0.55 }} />
        <motion.div style={{ opacity: capable ? fade : 1, y: capable ? lift : 0 }} className="relative z-10 flex h-full flex-col items-center justify-center text-center px-5 pointer-events-none">
          <div className="eyebrow mb-6 rise">A living observatory</div>
          <h1 className="display text-[clamp(56px,13vw,168px)] rise" style={{ animationDelay: '.12s' }}>Know your <em>sky</em>.</h1>
          <p className="mt-6 max-w-xl text-[clamp(16px,2vw,20px)] text-dim rise" style={{ animationDelay: '.3s' }}>Your birth chart, certified gemstones chosen by it, and the sciences to read it yourself. One place, honestly done.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3 pointer-events-auto rise" style={{ animationDelay: '.45s' }}>
            <Magnetic><Link href="/chart" className="btn btn-gold !px-8 !py-4 !text-base">Begin your chart</Link></Magnetic>
            <Magnetic><Link href="/sky" className="btn !px-7 !py-4 !text-base">Explore the sky now</Link></Magnetic>
          </div>
        </motion.div>
        {capable && (
          <div className="absolute bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-10 text-center pointer-events-none">
            <div className="mono text-[13px] text-dim tracking-widest">{clock} &middot; scroll to turn the sky</div>
            <div className="mx-auto mt-2 h-px w-48 bg-[var(--line)] relative"><motion.span className="absolute top-[-2px] h-1.5 w-1.5 rounded-full bg-accent" style={{ left: dotLeft }} /></div>
          </div>
        )}
      </div>
    </div>
  );
}

export function FeaturedStone({ hex, cut, ior }: { hex: string; cut: string; ior: number }) {
  const [on, setOn] = useState(false);
  const capable = useCapability();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { rootMargin: '200px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="h-full w-full">
      {on && capable ? <GemStage color={hex} cut={cut} ior={ior} height="100%" /> : (
        <div className="grid h-full place-items-center">
          <div className="h-48 w-48 rotate-45 rounded-[28%]" style={{ background: `radial-gradient(circle at 30% 25%, #fff9, ${hex} 55%, #000a)`, boxShadow: `0 0 90px -10px ${hex}` }} />
        </div>
      )}
    </div>
  );
}

export function Ticker({ items }: { items: { who: string; place?: string; quote: string }[] }) {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="flex gap-5 w-max" style={{ animation: 'marq 70s linear infinite' }}>
        {row.map((t, i) => (
          <figure key={i} className="glass w-[340px] shrink-0 p-6 !transform-none">
            <blockquote className="text-[15.5px] leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption className="mt-4 eyebrow !text-[11px]">{t.who}{t.place ? ` · ${t.place}` : ''}</figcaption>
          </figure>
        ))}
      </div>
      <style>{`@keyframes marq{to{transform:translateX(-50%)}} @media (prefers-reduced-motion: reduce){div[style*="marq"]{animation:none!important}}`}</style>
    </div>
  );
}

export function TodayStrip({ sky }: { sky: { panchang: any; planets: any[] } }) {
  const p = sky.panchang;
  const retro = sky.planets.filter((x) => x.retrograde && x.planet !== 'Rahu' && x.planet !== 'Ketu');
  return (
    <div className="glass frame grid gap-6 p-6 md:grid-cols-[auto_1fr] md:items-center md:p-8">
      <div className="flex items-center gap-5">
        <MoonPhase elongation={p.moonElongation} size={84} />
        <div>
          <div className="eyebrow">Today in the sky</div>
          <div className="display text-3xl">{p.paksha} {p.tithi}</div>
          <div className="mono text-[13px] text-dim">{Math.round(p.moonIllumination * 100)}% lit &middot; {p.waxing ? 'waxing' : 'waning'}</div>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
        {[['Nakshatra', `${p.nakshatra} · pada ${p.pada}`], ['Yoga', p.yoga], ['Karana', p.karana], ['Retrograde', retro.length ? retro.map((r) => r.planet).join(', ') : 'None']].map(([k, v]) => (
          <div key={k}><dt className="eyebrow !text-[10px]">{k}</dt><dd className="mt-1 text-[15px]">{v}</dd></div>
        ))}
      </dl>
      <div className="md:col-span-2 flex flex-wrap gap-2">
        {sky.planets.map((x) => (
          <span key={x.planet} className="chip" style={{ borderColor: PLANET_COLOR[x.planet] + '55' }}><Glyph planet={x.planet} size={14} />{x.sign} {Math.floor(x.degreeInSign)}&deg;</span>
        ))}
      </div>
    </div>
  );
}
