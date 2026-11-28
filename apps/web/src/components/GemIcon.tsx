'use client';
import { useId } from 'react';

function shade(hex: string, amt: number) {
  const v = parseInt((hex || '#888888').slice(1), 16);
  const c = (s: number) => Math.max(0, Math.min(255, ((v >> s) & 255) + amt));
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}

/** A faceted stone drawn in SVG: cheap enough for a whole grid. A light sweeps across on hover. */
export default function GemIcon({ hex, cut = 'oval', size = 150 }: { hex: string; cut?: string; size?: number }) {
  const id = useId().replace(/:/g, '');
  const a = shade(hex, 70), b = hex, c = shade(hex, -60), d = shade(hex, -110);
  if (cut === 'cabochon' || cut === 'round' && false) {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className="gem-svg">
        <defs><radialGradient id={id} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#fff" stopOpacity=".85" /><stop offset=".18" stopColor={a} /><stop offset=".6" stopColor={b} /><stop offset="1" stopColor={d} /></radialGradient></defs>
        <ellipse cx="50" cy="54" rx="40" ry="30" fill={`url(#${id})`} /><ellipse cx="38" cy="44" rx="12" ry="6" fill="#fff" opacity=".35" transform="rotate(-18 38 44)" />
      </svg>
    );
  }
  const shape = cut === 'emerald cut' ? 'M26 20 H74 L90 36 V64 L74 80 H26 L10 64 V36 Z' : cut === 'cushion' ? 'M30 14 H70 Q88 14 88 32 V68 Q88 86 70 86 H30 Q12 86 12 68 V32 Q12 14 30 14 Z' : cut === 'pear' ? 'M50 8 Q84 44 82 64 Q80 90 50 92 Q20 90 18 64 Q16 44 50 8 Z' : cut === 'round' ? 'M50 8 A42 42 0 1 1 49.9 8 Z' : 'M50 10 Q90 14 90 50 Q90 86 50 90 Q10 86 10 50 Q10 14 50 10 Z';
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className="gem-svg">
      <defs>
        <linearGradient id={id + 'a'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={c} /></linearGradient>
        <linearGradient id={id + 'b'} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor={b} /><stop offset="1" stopColor={d} /></linearGradient>
        <clipPath id={id + 'c'}><path d={shape} /></clipPath>
        <linearGradient id={id + 's'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <path d={shape} fill={`url(#${id}a)`} />
      <g clipPath={`url(#${id}c)`}>
        <polygon points="50,50 10,10 90,10" fill={a} opacity=".55" /><polygon points="50,50 90,10 90,90" fill={c} opacity=".5" /><polygon points="50,50 90,90 10,90" fill={`url(#${id}b)`} opacity=".8" /><polygon points="50,50 10,90 10,10" fill={b} opacity=".7" />
        <polygon points="50,50 30,30 70,30" fill="#fff" opacity=".28" /><polygon points="50,50 70,30 70,70" fill="#000" opacity=".12" /><polygon points="50,50 30,70 30,30" fill="#fff" opacity=".1" />
        <rect className="gem-shine" x="-60" y="-10" width="40" height="130" fill={`url(#${id}s)`} transform="rotate(20 50 50)" />
      </g>
      <path d={shape} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
      <style>{`.gem-svg{transition:transform .8s cubic-bezier(.22,1,.36,1);filter:drop-shadow(0 12px 22px ${hex}66)} *:hover>.gem-svg,.gem-svg:hover{transform:rotateY(18deg) scale(1.06)} .gem-shine{transform-box:fill-box;transition:transform 1.1s} *:hover>.gem-svg .gem-shine{transform:translateX(170px) rotate(20deg)}`}</style>
    </svg>
  );
}
