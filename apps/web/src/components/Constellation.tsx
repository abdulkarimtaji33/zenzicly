'use client';
import { useState } from 'react';
import { motion } from 'motion/react';

export interface Star { x: number; y: number; done?: boolean; locked?: boolean; title?: string; pos?: number; minutes?: number; kind?: string }

/** A course is a constellation: lessons are stars, finished lessons are lit and joined by lines. */
export default function Constellation({ stars, onSelect, active, mini = false, burst = false, label }: { stars: Star[]; onSelect?: (s: Star) => void; active?: number; mini?: boolean; burst?: boolean; label?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const lit = stars.map((s) => !!s.done);
  const segs: [Star, Star, boolean][] = [];
  for (let i = 1; i < stars.length; i++) segs.push([stars[i - 1], stars[i], lit[i] && lit[i - 1]]);
  const hs = hover !== null ? stars[hover] : null;
  return (
    <div className="relative w-full" style={{ aspectRatio: mini ? '16 / 10' : '16 / 9' }}>
      <svg viewBox="0 0 100 62" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={label || 'Course constellation'}>
        {segs.map(([a, b, on], i) => (
          <motion.line key={i} x1={a.x} y1={a.y * 0.62} x2={b.x} y2={b.y * 0.62} stroke={on ? 'var(--accent)' : 'var(--ink-dim)'} strokeWidth={on ? 0.45 : 0.18} strokeDasharray={on ? undefined : '1 1.2'} strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: on ? 0.95 : 0.4 }} transition={{ duration: 1.1, delay: 0.1 * i }} />
        ))}
        {stars.map((s, i) => {
          const r = mini ? 1.5 : 2.1;
          return (
            <g key={i} transform={`translate(${s.x} ${s.y * 0.62})`} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => onSelect?.(s)}
              style={{ cursor: onSelect && !s.locked ? 'pointer' : 'default' }} tabIndex={onSelect ? 0 : -1} role={onSelect ? 'button' : undefined} aria-label={s.title ? `Lesson ${s.pos}: ${s.title}${s.done ? ', completed' : s.locked ? ', locked' : ''}` : undefined}
              onKeyDown={(e) => { if (e.key === 'Enter') onSelect?.(s); }}>
              {s.done && <circle r={r * 3.2} fill="var(--accent)" opacity={0.16}><animate attributeName="r" values={`${r * 2.6};${r * 3.6};${r * 2.6}`} dur="3.4s" repeatCount="indefinite" /></circle>}
              <circle r={r * 1.7} fill="transparent" />
              <circle r={s.done ? r : r * 0.7} fill={s.done ? 'var(--accent)' : s.locked ? 'var(--ink-dim)' : 'var(--ink)'} opacity={s.done ? 1 : s.locked ? 0.4 : 0.85} />
              {active === s.pos && <circle r={r * 2} fill="none" stroke="var(--accent)" strokeWidth={0.25}><animate attributeName="r" values={`${r * 1.6};${r * 2.6};${r * 1.6}`} dur="2s" repeatCount="indefinite" /></circle>}
              {burst && s.done && <circle r={r * 5} fill="none" stroke="var(--accent)" strokeWidth={0.12} opacity={0.5} />}
            </g>
          );
        })}
      </svg>
      {hs && !mini && hs.title && (
        <div className="glass pointer-events-none absolute z-10 px-4 py-2 text-[13px] -translate-x-1/2 -translate-y-[130%] whitespace-nowrap" style={{ left: `${hs.x}%`, top: `${hs.y * 0.62 / 0.62}%` }}>
          <div className="eyebrow !text-[10px]">Lesson {hs.pos}{hs.kind === 'quiz' ? ' · quiz' : ''} · {hs.minutes} min</div>
          <div>{hs.title}{hs.locked ? ' (locked)' : ''}</div>
        </div>
      )}
    </div>
  );
}
