'use client';
import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'motion/react';

export const GLYPH: Record<string, string> = { Sun: '☉', Moon: '☽', Mars: '♂', Mercury: '☿', Jupiter: '♃', Venus: '♀', Saturn: '♄', Rahu: '☊', Ketu: '☋' };
export const SANSKRIT: Record<string, string> = { Sun: 'सूर्य', Moon: 'चन्द्र', Mars: 'मङ्गल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
export const PLANET_COLOR: Record<string, string> = { Sun: '#F29A3A', Moon: '#DCE3F0', Mars: '#E4573D', Mercury: '#2FBF8F', Jupiter: '#F4C542', Venus: '#F6F1FF', Saturn: '#6E8BFF', Rahu: '#B08A63', Ketu: '#B7A98B' };

/** Lists enter like stars appearing at dusk: a small random stagger, never an even ripple. */
export function Reveal({ children, delay = 0, y = 28, className, style }: { children: ReactNode; delay?: number; y?: number; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -8% 0px' });
  const [jit] = useState(() => Math.random() * 0.06);
  return (
    <motion.div ref={ref} className={className} style={style} initial={{ opacity: 0, y }} animate={seen ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: delay + jit, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

/** Numbers roll up like an odometer. */
export function Odometer({ value, prefix = '', suffix = '', decimals = 0 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const sp = useSpring(mv, { stiffness: 70, damping: 18 });
  useEffect(() => { if (seen) mv.set(value); }, [seen, value, mv]);
  useEffect(() => sp.on('change', (v) => { if (ref.current) ref.current.textContent = prefix + v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix; }), [sp, prefix, suffix, decimals]);
  return <span ref={ref} className="mono">{prefix}0{suffix}</span>;
}

/** Magnetic: the element leans toward the cursor. */
export function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 22 }), sy = useSpring(y, { stiffness: 180, damping: 22 });
  return (
    <motion.div ref={ref} style={{ x: sx, y: sy, display: 'inline-block' }}
      onPointerMove={(e) => { const r = ref.current!.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.div>
  );
}

/** A physically shaded moon: the terminator follows the real elongation. */
export function MoonPhase({ elongation, size = 56 }: { elongation: number; size?: number }) {
  const r = size / 2;
  const k = Math.cos((elongation * Math.PI) / 180); // 1 new .. -1 full
  const waxing = elongation < 180;
  const rx = Math.abs(k) * r;
  const lit = 'var(--ink)';
  const d = waxing
    ? `M ${r} 0 A ${r} ${r} 0 0 1 ${r} ${size} A ${rx} ${r} 0 0 ${k > 0 ? 0 : 1} ${r} 0 Z`
    : `M ${r} 0 A ${r} ${r} 0 0 0 ${r} ${size} A ${rx} ${r} 0 0 ${k > 0 ? 1 : 0} ${r} 0 Z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Moon, ${Math.round(((1 - k) / 2) * 100)}% lit`}>
      <circle cx={r} cy={r} r={r - 0.5} fill="#10142a" stroke="var(--line)" />
      <path d={d} fill={lit} opacity={0.92} />
    </svg>
  );
}

export function Glyph({ planet, size = 22 }: { planet: string; size?: number }) {
  return <span style={{ fontSize: size, color: PLANET_COLOR[planet], fontVariantEmoji: 'text' as never, lineHeight: 1 }} aria-hidden>{GLYPH[planet]}</span>;
}

export function Skeleton({ h = 120, className = '' }: { h?: number; className?: string }) { return <div className={'skeleton ' + className} style={{ height: h }} />; }

export function Section({ eyebrow, title, children, id }: { eyebrow?: string; title: ReactNode; children?: ReactNode; id?: string }) {
  return (
    <section id={id} className="wrap py-20 md:py-28">
      <Reveal>
        {eyebrow && <div className="eyebrow mb-4">{eyebrow}</div>}
        <h2 className="display text-[clamp(38px,6vw,84px)] max-w-[18ch]">{title}</h2>
      </Reveal>
      {children}
    </section>
  );
}

/** Pointer-follow highlight for .glass cards. */
export function useGlassPointer() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('.glass') as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px');
      el.style.setProperty('--my', e.clientY - r.top + 'px');
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
}
