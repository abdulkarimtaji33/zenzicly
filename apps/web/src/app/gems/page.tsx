'use client';
import Link from 'next/link';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import GemIcon from '@/components/GemIcon';
import { Glyph, PLANET_COLOR, SANSKRIT, Skeleton } from '@/components/ui';
import { call } from '@/lib/client';

const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
const SORTS = [['new', 'Newest'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['carat', 'Largest']];

function Browser() {
  const sp = useSearchParams();
  const r = useRouter();
  const planet = sp.get('planet') || '';
  const type = sp.get('type') || '';
  const sort = sp.get('sort') || 'new';
  const untreated = sp.get('untreated') === '1';
  const minCarat = sp.get('minCarat') || '';
  const [gems, setGems] = useState<any[] | null>(null);
  const [types, setTypes] = useState<any[]>([]);
  const [vault, setVault] = useState(false);
  const [filters, setFilters] = useState(false);
  const vref = useRef<HTMLDivElement>(null);

  const set = (k: string, v: string) => { const p = new URLSearchParams(sp.toString()); if (v) p.set(k, v); else p.delete(k); if (k === 'planet') p.delete('type'); r.replace('/gems?' + p.toString(), { scroll: false }); };
  useEffect(() => { call('/gem-types').then((x) => x.ok && setTypes(x.data)); }, []);
  useEffect(() => {
    setGems(null);
    const q = new URLSearchParams({ ...(planet && { planet }), ...(type && { type }), ...(untreated && { treatment: 'none' }), ...(minCarat && { minCarat }), sort });
    const min = sp.get('min'), max = sp.get('max'); if (min) q.set('min', min); if (max) q.set('max', max);
    call('/gems?' + q.toString()).then((x) => setGems(x.ok ? x.data : []));
  }, [planet, type, sort, untreated, minCarat, sp]);

  const accent = planet ? PLANET_COLOR[planet] : undefined;
  const typeOpts = useMemo(() => types.filter((t) => !planet || t.planet === planet), [types, planet]);
  return (
    <div style={accent ? ({ ['--accent' as never]: accent } as React.CSSProperties) : undefined} className="transition-colors duration-700">
      <div className="wrap pt-32">
        <div className="eyebrow mb-4">Gem atelier</div>
        <h1 className="display text-[clamp(44px,7.5vw,112px)] max-w-[14ch]">Stones with a <em>reason</em>.</h1>
        <p className="mt-5 max-w-xl text-dim">Every stone is one of a kind, with its treatment and laboratory report stated plainly. Start with a planet, or <Link href="/chart" className="text-accent underline">let your chart choose</Link>.</p>

        <div className="mt-12 -mx-4 overflow-x-auto px-4 pb-4" role="group" aria-label="Choose a planet">
          <div className="flex gap-3 w-max md:w-full md:justify-between">
            {PLANETS.map((p) => {
              const on = planet === p;
              return (
                <button key={p} onClick={() => set('planet', on ? '' : p)} aria-pressed={on} className="group flex w-[88px] shrink-0 flex-col items-center gap-2 rounded-3xl p-3 transition-colors" style={{ background: on ? `${PLANET_COLOR[p]}22` : 'transparent' }}>
                  <span className="grid h-16 w-16 place-items-center rounded-full border text-[28px] transition-transform duration-500 group-hover:scale-110" style={{ borderColor: on ? PLANET_COLOR[p] : 'var(--line)', boxShadow: on ? `0 0 34px -4px ${PLANET_COLOR[p]}` : 'none' }}><Glyph planet={p} size={28} /></span>
                  <span className="text-[13px]">{p}</span><span className="text-[11px] text-dim -mt-2">{SANSKRIT[p]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="wrap mt-8 flex flex-wrap items-center gap-3">
        <button className="btn !py-2" onClick={() => setFilters((f) => !f)} aria-expanded={filters}>Filters {filters ? '−' : '+'}</button>
        <select className="input !w-auto !py-2" value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <div className="ml-auto flex rounded-full border border-[var(--line)] p-1" role="group" aria-label="View">
          {[['Grid', false], ['Vault', true]].map(([l, v]) => <button key={l as string} className={'rounded-full px-4 py-1.5 text-[13px] ' + (vault === v ? 'bg-accent text-black' : 'text-dim')} aria-pressed={vault === v} onClick={() => setVault(v as boolean)}>{l as string}</button>)}
        </div>
      </div>
      <AnimatePresence>
        {filters && (
          <motion.div className="wrap overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <div className="glass mt-4 grid gap-5 p-6 md:grid-cols-4 !transform-none">
              <div><label className="lbl">Stone</label><select className="input" value={type} onChange={(e) => set('type', e.target.value)}><option value="">All stones</option>{typeOpts.map((t) => <option key={t.slug} value={t.slug}>{t.name} ({t.sanskrit_name})</option>)}</select></div>
              <div><label className="lbl">Min price (USD)</label><input className="input mono" type="number" min={0} defaultValue={sp.get('min') || ''} onBlur={(e) => set('min', e.target.value)} /></div>
              <div><label className="lbl">Max price (USD)</label><input className="input mono" type="number" min={0} defaultValue={sp.get('max') || ''} onBlur={(e) => set('max', e.target.value)} /></div>
              <div className="flex items-end gap-3"><label className="flex items-center gap-2 text-[14px]"><input type="checkbox" checked={untreated} onChange={(e) => set('untreated', e.target.checked ? '1' : '')} className="accent-[var(--accent)] h-4 w-4" /> Untreated only</label>{minCarat && <button className="chip on" onClick={() => set('minCarat', '')}>min {minCarat} ct {'✕'}</button>}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div ref={vref} className={'mt-8 py-10 ' + (vault ? 'bg-black' : '')} onPointerMove={(e) => { if (!vault || !vref.current) return; const b = vref.current.getBoundingClientRect(); vref.current.style.setProperty('--vx', e.clientX - b.left + 'px'); vref.current.style.setProperty('--vy', e.clientY - b.top + 'px'); }}
        style={vault ? { backgroundImage: 'radial-gradient(520px circle at var(--vx,50%) var(--vy,30%), rgba(255,236,190,.16), transparent 62%)' } : undefined}>
        <div className="wrap">
          {gems === null && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} h={340} />)}</div>}
          {gems && !gems.length && <p className="text-dim py-20 text-center">No stones match yet. Try loosening a filter.</p>}
          <div className={'grid gap-5 ' + (vault ? 'sm:grid-cols-3 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3')}>
            {gems?.map((g, i) => (
              <motion.div key={g.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 9) * 0.05 + Math.random() * 0.05, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
                <Link href={`/gems/${g.slug}`} className={vault ? 'group block p-4 text-center' : 'glass group block p-6'}>
                  <div className={'grid place-items-center ' + (vault ? 'h-44' : 'h-48')}><GemIcon hex={g.hex} cut={g.cut} size={vault ? 120 : 150} /></div>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="chip"><Glyph planet={g.planet} size={13} />{g.type_name}</span>
                    <span className="mono text-[12px] text-dim">{g.carat} ct</span>
                  </div>
                  <h3 className="mt-3 text-[16.5px] leading-snug">{g.title}</h3>
                  <div className="mt-2 flex items-center justify-between text-[13px] text-dim"><span>{g.treatment === 'none' ? 'Untreated' : `${g.treatment[0].toUpperCase()}${g.treatment.slice(1)}`} &middot; {g.lab}</span><span className="mono text-[17px] text-ink">${Number(g.price_usd).toLocaleString()}</span></div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GemsPage() { return <Suspense><Browser /></Suspense>; }
