'use client';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { Glyph, MoonPhase } from '@/components/ui';
import { useCapability } from '@/components/LivingSky';
import { call } from '@/lib/client';

const LivingSky = dynamic(() => import('@/components/LivingSky'), { ssr: false });

export default function Sky() {
  const capable = useCapability();
  const [sky, setSky] = useState<any>(null);
  const [hours, setHours] = useState(0);
  const [date, setDate] = useState('');
  const [loc, setLoc] = useState<{ lat: number; lon: number } | null>(null);
  const [live, setLive] = useState(true);
  useEffect(() => { call('/sky/now' + (date ? `?at=${date}T12:00:00Z` : '')).then((x) => x.ok && setSky(x.data)); }, [date]);
  useEffect(() => { if (!live) return; const t = setInterval(() => setHours((h) => h), 60_000); return () => clearInterval(t); }, [live]);
  const clock = useMemo(() => (sky ? new Date(new Date(sky.time).getTime() + hours * 3600_000).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''), [sky, hours]);
  const p = sky?.panchang;
  return (
    <div className="relative h-[100svh] overflow-hidden">
      <div className="absolute inset-0">{sky && capable ? <LivingSky planets={sky.planets} time={sky.time} hours={hours} lat={loc?.lat} lon={loc?.lon} /> : (
        <div className="grid h-full place-items-center px-6 text-center"><div><h1 className="display text-5xl">Sky now</h1><p className="text-dim mt-3 max-w-md mx-auto">{sky ? 'The 3D sky is off on this device to save battery. The positions are below.' : 'Reading the sky…'}</p></div></div>
      )}</div>
      <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,6,11,.6), transparent 22%, transparent 70%, rgba(5,6,11,.85))' }} />
      <div className="absolute left-4 top-24 md:left-8 md:top-28 max-w-[min(320px,80vw)]">
        <div className="eyebrow mb-2">The sky now</div>
        <h1 className="display text-[clamp(32px,4.5vw,56px)]">{clock || '…'}</h1>
        {p && <div className="glass mt-4 flex items-center gap-4 p-4 !transform-none"><MoonPhase elongation={p.moonElongation} size={52} /><div><div className="text-[15px]">{p.paksha} {p.tithi}</div><div className="mono text-[12px] text-dim">{p.nakshatra} &middot; {p.yoga}</div></div></div>}
        {!capable && sky && <ul className="glass mt-4 p-4 space-y-1 text-[14px] !transform-none">{sky.planets.map((x: any) => <li key={x.planet} className="flex gap-2"><Glyph planet={x.planet} size={15} /> {x.planet} {x.sign} {Math.floor(x.degreeInSign)}&deg;</li>)}</ul>}
      </div>
      <div className="absolute inset-x-0 bottom-20 md:bottom-6 flex justify-center px-3">
        <div className="glass flex w-full max-w-3xl flex-wrap items-center gap-4 p-4 !transform-none" role="group" aria-label="Sky controls">
          <label className="flex min-w-[220px] flex-1 items-center gap-3 text-[13px]"><span className="eyebrow !text-[10px]">Time</span><input type="range" min={-12} max={36} step={0.25} value={hours} onChange={(e) => setHours(+e.target.value)} className="w-full accent-[var(--accent)]" aria-label="Scrub time in hours from now" /><span className="mono w-14 text-right">{hours >= 0 ? '+' : ''}{hours.toFixed(1)}h</span></label>
          <label className="flex items-center gap-2 text-[13px]"><span className="eyebrow !text-[10px]">Date</span><input type="date" className="input mono !w-auto !py-1.5" value={date} onChange={(e) => { setDate(e.target.value); setHours(0); }} /></label>
          <button className="btn !py-2" onClick={() => navigator.geolocation?.getCurrentPosition((g) => setLoc({ lat: g.coords.latitude, lon: g.coords.longitude }))}>{loc ? 'Location set' : 'Use my location'}</button>
          <button className="btn !py-2" onClick={() => { setHours(0); setDate(''); }}>Now</button>
        </div>
      </div>
    </div>
  );
}
