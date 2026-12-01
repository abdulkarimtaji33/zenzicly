'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Pick-only date field: shows DD / MM / YYYY, cannot be typed into. Value is YYYY-MM-DD. */
export default function DatePicker({ value, onChange, min = '1900-01-01', max, label, id }: { value: string; onChange: (v: string) => void; min?: string; max?: string; label?: string; id?: string }) {
  const today = new Date();
  const maxV = max || `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'days' | 'months' | 'years'>('days');
  const init = value ? value.split('-').map(Number) : [1990, 6];
  const [y, setY] = useState(init[0]);
  const [m, setM] = useState(init[1] - 1);
  const [yPage, setYPage] = useState(Math.floor(init[0] / 12) * 12);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('mousedown', down); addEventListener('keydown', key);
    return () => { removeEventListener('mousedown', down); removeEventListener('keydown', key); };
  }, [open]);

  const [vy, vm, vd] = value ? value.split('-').map(Number) : [0, 0, 0];
  const first = (new Date(y, m, 1).getDay() + 6) % 7; // Monday first
  const days = new Date(y, m + 1, 0).getDate();
  const inRange = (yy: number, mm: number, dd: number) => { const s = `${yy}-${pad(mm + 1)}-${pad(dd)}`; return s >= min && s <= maxV; };
  const minY = +min.slice(0, 4), maxY = +maxV.slice(0, 4);
  const step = (d: number) => { let nm = m + d, ny = y; if (nm < 0) { nm = 11; ny--; } if (nm > 11) { nm = 0; ny++; } if (ny < minY || ny > maxY) return; setM(nm); setY(ny); };
  const shown = value ? `${pad(vd)} / ${pad(vm)} / ${vy}` : 'DD / MM / YYYY';

  return (
    <div ref={ref} className="relative">
      <button type="button" id={id} className="input flex items-center justify-between text-left" aria-haspopup="dialog" aria-expanded={open} aria-label={label || 'Choose date'} onClick={() => { setOpen((o) => !o); setView('days'); }}>
        <span className={'mono tracking-wide ' + (value ? '' : 'text-dim')}>{shown}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.6" aria-hidden><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-label="Date picker" className="glass absolute left-0 z-40 mt-2 w-[min(320px,calc(100vw-48px))] p-4 !transform-none"
            initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
            <div className="mb-3 flex items-center justify-between gap-1">
              <button type="button" className="btn !p-0 h-9 w-9" aria-label={view === 'years' ? 'Previous years' : 'Previous month'} onClick={() => (view === 'years' ? setYPage((p) => Math.max(Math.floor(minY / 12) * 12, p - 12)) : view === 'months' ? y > minY && setY(y - 1) : step(-1))}>{'‹'}</button>
              <div className="flex gap-1">
                <button type="button" className="rounded-full px-3 py-1.5 text-[15px] hover:bg-[var(--gold-glow)]" onClick={() => setView(view === 'months' ? 'days' : 'months')}>{MONTHS[m]}</button>
                <button type="button" className="rounded-full px-3 py-1.5 text-[15px] mono hover:bg-[var(--gold-glow)]" onClick={() => { setYPage(Math.floor(y / 12) * 12); setView(view === 'years' ? 'days' : 'years'); }}>{y}</button>
              </div>
              <button type="button" className="btn !p-0 h-9 w-9" aria-label={view === 'years' ? 'Next years' : 'Next month'} onClick={() => (view === 'years' ? setYPage((p) => Math.min(Math.floor(maxY / 12) * 12, p + 12)) : view === 'months' ? y < maxY && setY(y + 1) : step(1))}>{'›'}</button>
            </div>
            {view === 'days' && (
              <div>
                <div className="grid grid-cols-7 text-center text-[11px] text-dim mono mb-1">{DOW.map((d) => <span key={d} className="py-1">{d}</span>)}</div>
                <div className="grid grid-cols-7 gap-y-1">
                  {Array.from({ length: first }, (_, i) => <span key={'b' + i} />)}
                  {Array.from({ length: days }, (_, i) => {
                    const d = i + 1, ok = inRange(y, m, d), sel = vy === y && vm === m + 1 && vd === d;
                    const isToday = today.getFullYear() === y && today.getMonth() === m && today.getDate() === d;
                    return (
                      <button key={d} type="button" disabled={!ok} aria-pressed={sel} onClick={() => { onChange(`${y}-${pad(m + 1)}-${pad(d)}`); setOpen(false); }}
                        className={'mx-auto h-9 w-9 rounded-full text-[14px] mono transition-colors ' + (sel ? 'bg-accent text-black font-semibold shadow-[0_0_18px_var(--accent)]' : ok ? 'hover:bg-[var(--gold-glow)]' : 'text-dim opacity-30 cursor-not-allowed') + (isToday && !sel ? ' ring-1 ring-[var(--accent)]' : '')}>{d}</button>
                    );
                  })}
                </div>
              </div>
            )}
            {view === 'months' && (
              <div className="grid grid-cols-3 gap-2">
                {MONTHS.map((n, i) => <button key={n} type="button" className={'rounded-2xl py-3 text-[14px] ' + (i === m ? 'bg-accent text-black' : 'hover:bg-[var(--gold-glow)]')} onClick={() => { setM(i); setView('days'); }}>{n.slice(0, 3)}</button>)}
              </div>
            )}
            {view === 'years' && (
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 12 }, (_, i) => yPage + i).map((yy) => {
                  const ok = yy >= minY && yy <= maxY;
                  return <button key={yy} type="button" disabled={!ok} className={'rounded-2xl py-3 text-[14px] mono ' + (yy === y ? 'bg-accent text-black' : ok ? 'hover:bg-[var(--gold-glow)]' : 'opacity-25 cursor-not-allowed')} onClick={() => { setY(yy); setView('months'); }}>{yy}</button>;
                })}
              </div>
            )}
            <div className="mt-3 flex justify-between text-[12px] text-dim"><span>Pick a day, or tap the year to jump.</span>{value && <button type="button" className="underline" onClick={() => { onChange(''); setOpen(false); }}>Clear</button>}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
