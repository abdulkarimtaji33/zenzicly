'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import GemIcon from './GemIcon';
import { Glyph } from './ui';
import { useCapability } from './LivingSky';
import { call, useZ } from '@/lib/client';

const GemStage = dynamic(() => import('./GemStage'), { ssr: false, loading: () => <div className="skeleton h-full w-full" /> });

export function Stage({ hex, cut, ior }: { hex: string; cut: string; ior: number }) {
  const capable = useCapability();
  return capable ? <GemStage color={hex} cut={cut} ior={ior} height={520} /> : <div className="grid h-[420px] place-items-center"><GemIcon hex={hex} cut={cut} size={260} /></div>;
}

/** Checks this stone against the visitor's last chart, using the same rules table as the Gem Match. */
export function FitCheck({ typeSlug, planet }: { typeSlug: string; planet: string }) {
  const [state, setState] = useState<{ role: string; reason: string } | null | 'none'>(null);
  useEffect(() => {
    try {
      const j = sessionStorage.getItem('zz_last_chart');
      if (!j) { setState('none'); return; }
      const picks: any[] = JSON.parse(j).res.picks;
      const hit = picks.find((p) => p.planet === planet);
      setState(hit ? { role: hit.role, reason: hit.reason } : 'none');
    } catch { setState('none'); }
  }, [typeSlug, planet]);
  if (state === null) return null;
  if (state === 'none') return (
    <div className="glass p-5"><div className="eyebrow !text-[10px]">Is this right for me?</div><p className="mt-2 text-[15px] text-dim">That depends on your chart. <Link href="/chart" className="text-accent underline">Draw your chart</Link> and we will tell you plainly: yes, with care, or no.</p></div>
  );
  const map: Record<string, [string, string]> = { primary: ['Yes: your primary stone', '#7ee2a8'], support: ['Yes: a supporting stone', '#9ad7a8'], avoid: ['Not for this chart', '#ff8a6b'], consult: ['Consult first', '#f4c542'] };
  const [label, color] = map[state.role] || ['Consult first', '#f4c542'];
  return (
    <div className="glass p-5" style={{ borderColor: color }}>
      <div className="eyebrow !text-[10px]">Is this right for me?</div>
      <div className="display text-2xl mt-1" style={{ color }}>{label}</div>
      <p className="mt-2 text-[14.5px] text-dim">{state.reason}</p>
    </div>
  );
}

export function BuyBox({ gem }: { gem: { id: number; title: string; price_usd: number; slug: string; hex: string; status: string } }) {
  const { add, token, cart, say, openCart } = useZ();
  const [busy, setBusy] = useState(false);
  const inCart = cart.some((c) => c.type === 'gem' && c.id === gem.id);
  const hold = async () => {
    setBusy(true);
    const r = await call('/cart/reserve', { method: 'POST', json: { gemId: gem.id, token } });
    setBusy(false);
    if (!r.ok) { say(r.data?.message || 'This stone is being held by someone else.'); return; }
    add({ type: 'gem', id: gem.id, title: gem.title, price: Number(gem.price_usd), slug: gem.slug, hex: gem.hex });
    say('Held for you for 15 minutes.');
  };
  return (
    <div className="glass frame p-6">
      <div className="mono text-4xl">${Number(gem.price_usd).toLocaleString()}</div>
      <p className="text-[13px] text-dim mt-1">Single stone. Insured shipping calculated at checkout. 14-day return on unworn stones.</p>
      {inCart ? <button className="btn btn-gold w-full mt-5" onClick={() => openCart(true)}>In your cart: view</button>
        : <button className="btn btn-gold w-full mt-5 !py-4" disabled={busy || !['available', 'reserved'].includes(gem.status)} onClick={hold}>{busy ? 'Holding…' : 'Hold this stone for 15 minutes'}</button>}
      <p className="text-[12px] text-dim mt-3 flex gap-2"><span aria-hidden>{'⌛'}</span> A reservation keeps the stone from other buyers while you check out. It is released automatically.</p>
    </div>
  );
}

export function RitualPreview({ type, windows }: { type: any; windows: { date: string; tithi: string; nakshatra: string; why: string[] }[] }) {
  return (
    <div className="glass p-6">
      <div className="eyebrow !text-[10px]">Your wearing ritual, included</div>
      <dl className="mt-4 grid grid-cols-2 gap-4 text-[14px]">
        {[['Finger', type.finger], ['Metal', type.metal], ['Day', type.weekday], ['Mantra', type.mantra]].map(([k, v]) => <div key={k} className={k === 'Mantra' ? 'col-span-2' : ''}><dt className="eyebrow !text-[10px]">{k}</dt><dd className={k === 'Mantra' ? 'italic' : ''}>{v}</dd></div>)}
      </dl>
      <div className="eyebrow !text-[10px] mt-5 mb-2">Next auspicious days, from the real sky</div>
      <ul className="space-y-2">
        {windows.map((w) => (
          <li key={w.date} className="flex items-baseline justify-between gap-3 text-[14px] border-b border-[var(--line)] pb-2">
            <span className="mono">{new Date(w.date + 'T12:00:00Z').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
            <span className="text-dim text-right">{w.tithi}, {w.nakshatra}{w.why.length ? ` · ${w.why.join(', ')}` : ''}</span>
          </li>
        ))}
        {!windows.length && <li className="text-dim text-[14px]">Calculating…</li>}
      </ul>
      <p className="text-[12px] text-dim mt-3">Best within the first hour after sunrise. A personal card with your own timings arrives with the stone.</p>
    </div>
  );
}

export function PlanetBadge({ planet, name }: { planet: string; name: string }) { return <span className="chip"><Glyph planet={planet} size={13} />{name}</span>; }
