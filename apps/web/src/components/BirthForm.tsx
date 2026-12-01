'use client';
import { useEffect, useRef, useState } from 'react';
import { call } from '@/lib/client';
import DatePicker from './DatePicker';

export interface BirthValue { name: string; date: string; time: string; cityId?: number; place?: string; weightKg: number }

function TimeDial({ time, onChange }: { time: string; onChange: (t: string) => void }) {
  const ref = useRef<SVGSVGElement>(null);
  const [h, m] = time.split(':').map(Number);
  const mins = h * 60 + m;
  const ang = (mins / 1440) * 360;
  const set = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const a = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
    const t = Math.round((((a + 360) % 360) / 360) * 288) * 5 % 1440;
    onChange(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
  };
  const night = mins < 360 || mins >= 1080;
  const hx = 70 + 54 * Math.sin((ang * Math.PI) / 180), hy = 70 - 54 * Math.cos((ang * Math.PI) / 180);
  return (
    <div className="flex items-center gap-5">
      <svg ref={ref} viewBox="0 0 140 140" width="148" height="148" className="shrink-0 cursor-grab touch-none select-none" role="slider" aria-label="Birth time" aria-valuemin={0} aria-valuemax={1439} aria-valuenow={mins} aria-valuetext={time} tabIndex={0}
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); set(e); }} onPointerMove={(e) => e.buttons && set(e)}
        onKeyDown={(e) => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : 0; if (d) { e.preventDefault(); const t = (mins + d + 1440) % 1440; onChange(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`); } }}>
        <circle cx="70" cy="70" r="64" fill="color-mix(in srgb, var(--night-1) 80%, transparent)" stroke="var(--line)" />
        {Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; const l = i % 6 === 0 ? 8 : 4; return <line key={i} x1={70 + 56 * Math.sin(a)} y1={70 - 56 * Math.cos(a)} x2={70 + (56 - l) * Math.sin(a)} y2={70 - (56 - l) * Math.cos(a)} stroke="var(--accent)" strokeWidth={i % 6 === 0 ? 1.4 : 0.8} opacity={0.7} />; })}
        <line x1="70" y1="70" x2={hx} y2={hy} stroke="var(--accent)" strokeWidth="1.6" />
        <circle cx={hx} cy={hy} r="9" fill="var(--accent)" />
        <text x={hx} y={hy + 4.5} textAnchor="middle" fontSize="12" fill="#1a1205">{night ? '☽' : '☉'}</text>
        <text x="70" y="76" textAnchor="middle" fontSize="19" fill="var(--ink)" className="mono">{time}</text>
        <text x="70" y="16" textAnchor="middle" fontSize="7" fill="var(--ink-dim)">00</text><text x="128" y="73" fontSize="7" fill="var(--ink-dim)">06</text><text x="66" y="130" fontSize="7" fill="var(--ink-dim)">12</text><text x="6" y="73" fontSize="7" fill="var(--ink-dim)">18</text>
      </svg>
      <div className="flex-1">
        <label className="lbl" htmlFor="bt">Time of birth</label>
        <input id="bt" className="input mono" type="time" value={time} onChange={(e) => e.target.value && onChange(e.target.value)} />
        <p className="text-[12px] text-dim mt-2">Drag the dial or type. If you are unsure, 12:00 gives a good Moon and planets, but the rising sign may shift.</p>
      </div>
    </div>
  );
}

function Globe({ lat, lon }: { lat: number; lon: number }) {
  const R = 38, lam0 = (lon * Math.PI) / 180, phi0 = (lat * Math.PI) / 180;
  const proj = (la: number, lo: number) => {
    const phi = (la * Math.PI) / 180, lam = (lo * Math.PI) / 180 - lam0;
    const x = Math.cos(phi) * Math.sin(lam), y = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(lam);
    const z = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lam);
    return { x: 44 + R * x, y: 44 - R * y, v: z > 0 };
  };
  const seg = (pts: [number, number][]) => { let d = "", pen = false; for (const [la, lo] of pts) { const p = proj(la, lo); if (p.v) { d += (pen ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1); pen = true; } else pen = false; } return d; };
  const lines: string[] = [];
  for (let la = -60; la <= 60; la += 30) lines.push(seg(Array.from({ length: 61 }, (_, i) => [la, -180 + i * 6] as [number, number])));
  for (let lo = -180; lo < 180; lo += 30) lines.push(seg(Array.from({ length: 31 }, (_, i) => [-90 + i * 6, lo] as [number, number])));
  return (
    <svg viewBox="0 0 88 88" width="88" height="88" aria-hidden className="shrink-0">
      <circle cx="44" cy="44" r={R} fill="color-mix(in srgb, var(--night-3) 60%, transparent)" stroke="var(--line)" />
      {lines.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--ink-dim)" strokeWidth="0.4" opacity="0.6" />)}
      <circle cx="44" cy="44" r="2.6" fill="var(--accent)"><animate attributeName="r" values="2.4;4.2;2.4" dur="2s" repeatCount="indefinite" /></circle>
    </svg>
  );
}

function PlacePicker({ value, onPick }: { value: { id: number; label: string; lat: number; lon: number } | null; onPick: (c: { id: number; label: string; lat: number; lon: number }) => void }) {
  const [q, setQ] = useState(value?.label || '');
  const [list, setList] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 2 || (value && q === value.label)) { setList([]); return; }
    timer.current = setTimeout(async () => { const r = await call('/cities?q=' + encodeURIComponent(q.trim())); if (r.ok) { setList(r.data); setOpen(true); } }, 220);
    return () => clearTimeout(timer.current);
  }, [q, value]);
  return (
    <div className="flex items-start gap-4">
      <Globe lat={value?.lat ?? 20} lon={value?.lon ?? 0} />
      <div className="relative flex-1">
        <label className="lbl" htmlFor="pl">Place of birth</label>
        <input id="pl" className="input" autoComplete="off" placeholder="Start typing a city" value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} role="combobox" aria-expanded={open} aria-controls="pl-list" />
        {open && list.length > 0 && (
          <ul id="pl-list" role="listbox" className="glass absolute z-30 mt-2 w-full p-1.5 max-h-72 overflow-auto !transform-none">
            {list.map((c) => (
              <li key={c.id} role="option" aria-selected={false}>
                <button type="button" className="w-full rounded-xl px-3 py-2 text-left text-[14.5px] hover:bg-[var(--gold-glow)]" onClick={() => { const label = [c.name, c.state_name, c.country_name].filter(Boolean).join(', '); onPick({ id: c.id, label, lat: +c.latitude, lon: +c.longitude }); setQ(label); setOpen(false); setList([]); }}>
                  {c.name}<span className="text-dim">, {c.state_name}, {c.country_name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function BirthForm({ onSubmit, busy, initial, cta = 'Draw my chart' }: { onSubmit: (v: BirthValue) => void; busy?: boolean; initial?: Partial<BirthValue>; cta?: string }) {
  const [name, setName] = useState(initial?.name || '');
  const [date, setDate] = useState(initial?.date || '');
  const [time, setTime] = useState(initial?.time || '12:00');
  const [weight, setWeight] = useState(initial?.weightKg || 65);
  const [city, setCity] = useState<{ id: number; label: string; lat: number; lon: number } | null>(null);
  const ok = date && city;
  return (
    <form className="glass frame p-6 md:p-9 grid gap-7" onSubmit={(e) => { e.preventDefault(); if (ok) onSubmit({ name: name.trim() || 'Seeker', date, time, cityId: city!.id, place: city!.label, weightKg: weight }); }}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="lbl" htmlFor="nm">Your name</label><input id="nm" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="As you are known" maxLength={80} /></div>
        <div><label className="lbl" htmlFor="dt">Date of birth</label><input id="dt" className="input mono" type="date" value={date} onChange={(e) => setDate(e.target.value)} min="1900-01-01" max={new Date().toISOString().slice(0, 10)} required /></div>
      </div>
      <TimeDial time={time} onChange={setTime} />
      <PlacePicker value={city} onPick={setCity} />
      <div>
        <label className="lbl" htmlFor="wt">Body weight, for stone size: <span className="mono text-ink">{weight} kg</span></label>
        <input id="wt" type="range" min={30} max={150} value={weight} onChange={(e) => setWeight(+e.target.value)} className="w-full accent-[var(--accent)]" />
      </div>
      <button className="btn btn-gold !py-4 !text-base" disabled={!ok || busy} type="submit">{busy ? 'Reading the sky…' : cta}</button>
      <p className="text-[12px] text-dim -mt-3">Your birth data is private and never appears in a web address. A guidance tool for reflection, not a promise of outcomes.</p>
    </form>
  );
}
