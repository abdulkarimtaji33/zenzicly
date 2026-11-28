'use client';
import { useState } from 'react';
import { motion } from 'motion/react';
import { call } from '@/lib/client';

function guestId() { try { let g = localStorage.getItem('zz_guest'); if (!g) { g = crypto.randomUUID(); localStorage.setItem('zz_guest', g); } return g; } catch { return 'anon'; } }

export default function Tarot() {
  const [card, setCard] = useState<any>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [flip, setFlip] = useState(false);
  const draw = async (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const r = await call('/tarot/today', { headers: { 'x-guest': guestId() } });
    if (r.ok) { setCard(r.data); setTimeout(() => setFlip(true), 650); }
  };
  const N = 9;
  return (
    <div className="wrap pt-32 pb-20 text-center">
      <div className="eyebrow mb-4">One card, once a day</div>
      <h1 className="display text-[clamp(44px,7vw,100px)]">Today&apos;s <em>card</em>.</h1>
      <p className="mx-auto mt-4 max-w-md text-dim">Breathe, then choose a card from the fan. You may draw once each day: the same card will wait for you if you return.</p>
      <div className="relative mx-auto mt-14 h-[420px] max-w-3xl" style={{ perspective: 1400 }}>
        {Array.from({ length: N }, (_, i) => {
          const t = i - (N - 1) / 2;
          const sel = picked === i;
          return (
            <motion.button key={i} aria-label={`Card ${i + 1}`} disabled={picked !== null} onClick={() => draw(i)}
              className="absolute left-1/2 top-1/2 h-[300px] w-[180px] origin-[50%_130%] rounded-2xl border border-[var(--line)] cursor-pointer"
              style={{ marginLeft: -90, marginTop: -170, background: 'linear-gradient(145deg, var(--night-3), var(--night-1))', backfaceVisibility: 'hidden' }}
              initial={{ rotate: 0, y: 60, opacity: 0 }}
              animate={sel ? { rotate: 0, y: -10, x: -t * 0, scale: 1.12, opacity: picked !== null ? 0 : 1 } : { rotate: t * 9, y: Math.abs(t) * 8, opacity: picked !== null ? 0.15 : 1 }}
              whileHover={picked === null ? { y: -20 + Math.abs(t) * 8, scale: 1.04 } : undefined}
              transition={{ type: 'spring', stiffness: 160, damping: 20, delay: picked === null ? i * 0.05 : 0 }}>
              <svg viewBox="0 0 100 160" className="h-full w-full" aria-hidden><rect x="6" y="6" width="88" height="148" rx="8" fill="none" stroke="var(--accent)" strokeWidth=".6" opacity=".7" /><circle cx="50" cy="80" r="26" fill="none" stroke="var(--accent)" strokeWidth=".6" /><path d="M50 50 L56 74 L80 80 L56 86 L50 110 L44 86 L20 80 L44 74 Z" fill="none" stroke="var(--accent)" strokeWidth=".7" /></svg>
            </motion.button>
          );
        })}
        {picked !== null && (
          <motion.div className="absolute left-1/2 top-1/2 h-[340px] w-[210px]" style={{ marginLeft: -105, marginTop: -190, transformStyle: 'preserve-3d' }} animate={{ rotateY: flip ? 180 : 0, y: flip ? -6 : 0 }} transition={{ type: 'spring', stiffness: 70, damping: 14 }}>
            <div className="absolute inset-0 rounded-2xl border border-[var(--line)]" style={{ backfaceVisibility: 'hidden', background: 'linear-gradient(145deg, var(--night-3), var(--night-1))' }} />
            <div className="absolute inset-0 rounded-2xl p-5 text-[#2b1d06] flex flex-col justify-between" style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', background: 'linear-gradient(145deg,#fce7a2,#e9b65c 45%,#b7822f)', boxShadow: '0 30px 60px -20px rgba(0,0,0,.6)' }}>
              {card && (<>
                <div className="mono text-[10px] tracking-[0.3em] uppercase opacity-70">{card.card.arcana === 'major' ? 'Major arcana' : card.card.suit}</div>
                <div className={card.reversed ? 'rotate-180' : ''}><svg viewBox="0 0 100 100" className="mx-auto h-24 w-24" fill="none" stroke="#2b1d06" strokeWidth="1.2"><circle cx="50" cy="50" r="34" /><path d="M50 12 L58 42 L88 50 L58 58 L50 88 L42 58 L12 50 L42 42 Z" /></svg></div>
                <div><div className="display text-3xl leading-none">{card.card.name}</div>{card.reversed && <div className="mono text-[11px] uppercase tracking-widest">reversed</div>}</div>
              </>)}
            </div>
          </motion.div>
        )}
      </div>
      {card && flip && <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mx-auto mt-6 max-w-lg text-[17px]"><b className="display text-2xl">{card.card.name}{card.reversed ? ' (reversed)' : ''}.</b> {card.meaning} <span className="block mt-3 text-[13px] text-dim">For reflection, not prediction.</span></motion.p>}
    </div>
  );
}
