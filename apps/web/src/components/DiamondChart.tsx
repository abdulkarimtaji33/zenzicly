'use client';
import { motion } from 'motion/react';
import { GLYPH, PLANET_COLOR } from './ui';

export interface ChartPlanet { planet: string; house: number; sign: string; signIndex: number; degreeInSign: number; isRetrograde?: boolean }

// Centre of each house in the North-Indian diamond layout (400x400).
const C: Record<number, [number, number]> = { 1: [200, 92], 2: [100, 42], 3: [42, 100], 4: [92, 200], 5: [42, 300], 6: [100, 358], 7: [200, 308], 8: [300, 358], 9: [358, 300], 10: [308, 200], 11: [358, 100], 12: [300, 42] };
const AB: Record<string, string> = { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' };

/** The birth chart, drawn line by line, with each graha flying from the sky into its house. */
export default function DiamondChart({ lagnaSignIndex, planets, animate = true, size = 420 }: { lagnaSignIndex: number; planets: ChartPlanet[]; animate?: boolean; size?: number }) {
  const byHouse: Record<number, ChartPlanet[]> = {};
  planets.forEach((p) => (byHouse[p.house] ||= []).push(p));
  const signNo = (h: number) => ((lagnaSignIndex + h - 1) % 12) + 1;
  return (
    <svg viewBox="-6 -6 412 412" width="100%" style={{ maxWidth: size }} role="img" aria-label={`Birth chart. Ascendant is sign ${lagnaSignIndex + 1}. ${planets.map((p) => `${p.planet} in house ${p.house}`).join(', ')}.`}>
      <g className={animate ? 'ink' : ''} fill="none" stroke="var(--accent)" strokeWidth="1.4" style={{ ['--len' as never]: 600 }}>
        <polygon points="0,0 400,0 400,400 0,400" />
        <line x1="0" y1="0" x2="400" y2="400" /><line x1="400" y1="0" x2="0" y2="400" />
        <polygon points="200,0 400,200 200,400 0,200" />
      </g>
      <motion.polygon points="200,0 300,100 200,200 100,100" fill="var(--accent)" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.22, 0.1] }} transition={{ delay: animate ? 3.4 : 0, duration: 2 }} />
      {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
        <text key={h} x={C[h][0] + (h === 1 || h === 7 ? 0 : h % 3 === 1 ? 0 : 0)} y={C[h][1] - (byHouse[h]?.length ? 20 : -4)} textAnchor="middle" fontSize="14" fill="var(--ink-dim)" className="mono">{signNo(h)}</text>
      ))}
      {planets.map((p, i) => {
        const same = byHouse[p.house];
        const idx = same.indexOf(p);
        const [cx, cy] = C[p.house];
        const cols = Math.min(2, same.length);
        const ox = (idx % cols - (cols - 1) / 2) * 44, oy = Math.floor(idx / cols) * 30 - 6;
        return (
          <motion.g key={p.planet} initial={animate ? { x: 200 - (cx + ox), y: 200 - (cy + oy), opacity: 0, scale: 0.2 } : false} animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            transition={{ delay: animate ? 1.6 + i * 0.18 : 0, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
            <text x={cx + ox} y={cy + oy + 6} textAnchor="middle" fontSize="26" fill={PLANET_COLOR[p.planet]} style={{ fontVariantEmoji: 'text' as never }}>{GLYPH[p.planet]}</text>
            <text x={cx + ox + 15} y={cy + oy + 16} textAnchor="start" fontSize="12" fill="var(--ink-dim)" className="mono">{AB[p.planet]}{p.isRetrograde && p.planet !== 'Rahu' && p.planet !== 'Ketu' ? 'r' : ''}</text>
          </motion.g>
        );
      })}
      <text x="200" y="30" textAnchor="middle" fontSize="12" letterSpacing="3" fill="var(--accent)" className="mono">ASC</text>
    </svg>
  );
}
