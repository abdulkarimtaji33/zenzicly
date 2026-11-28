'use client';
import { use, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoonPhase, Skeleton } from '@/components/ui';
import { call, useZ } from '@/lib/client';

const elong = (d: Date) => { const jd = d.getTime() / 86400000 + 2440587.5; return (((jd - 2451550.1) / 29.530588853) % 1) * 360; };

export default function Book({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { user, add, say, openCart, ready } = useZ();
  const r = useRouter();
  const [a, setA] = useState<any>(null);
  const [av, setAv] = useState<any>(null);
  const [day, setDay] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);
  useEffect(() => { call('/astrologers/' + slug).then((x) => x.ok && setA(x.data)); call(`/astrologers/${slug}/availability?days=21`).then((x) => { if (x.ok) { setAv(x.data); setDay(x.data.days[0]?.date || ''); } }); }, [slug]);
  const slots: string[] = av?.days.find((d: any) => d.date === day)?.slots || [];
  const hold = async (iso: string) => {
    if (!user) { r.push(`/login?next=/consult/${slug}`); return; }
    setBusy(true);
    const x = await call('/bookings/hold', { method: 'POST', json: { astrologerId: a.id, startsAt: iso } });
    setBusy(false);
    if (!x.ok) { say(x.data?.message || 'That time is no longer available.'); call(`/astrologers/${slug}/availability?days=21`).then((y) => y.ok && setAv(y.data)); return; }
    add({ type: 'booking', id: x.data.bookingId, title: `Consultation with ${a.name}`, price: Number(a.price_usd) });
    say('Held for 10 minutes. Complete checkout to confirm.'); openCart(true);
  };
  if (!a || !av) return <div className="wrap pt-40"><Skeleton h={400} /></div>;
  const sp: string[] = typeof a.specialties === 'string' ? JSON.parse(a.specialties) : a.specialties;
  return (
    <div className="wrap pt-32 pb-10 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <div className="eyebrow mb-3">Consultation</div>
        <h1 className="display text-[clamp(40px,6vw,88px)]">{a.name}</h1>
        <p className="mt-4 text-lg text-dim">{a.headline}</p>
        <p className="mt-5 text-[15.5px] leading-relaxed text-dim measure">{a.bio}</p>
        <div className="mt-5 flex flex-wrap gap-2">{sp.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        <div className="mt-8 glass p-5 !transform-none inline-block"><span className="mono text-3xl">${Number(a.price_usd)}</span><span className="text-dim"> &middot; {a.minutes} minutes &middot; video</span></div>
        <p className="mt-4 text-[13px] text-dim">Your times are shown in <b className="text-ink">{tz}</b>. {a.name.split(' ')[0]} works in {a.timezone}. Sessions are reflective guidance, not medical, legal or financial advice.</p>
      </div>
      <div className="glass frame p-6 !transform-none">
        <h2 className="display text-3xl mb-1">Choose a night</h2>
        <p className="text-[13px] text-dim mb-5">Each day shows the Moon as it will be. Waxing evenings are traditionally chosen for beginnings.</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7" role="group" aria-label="Days">
          {av.days.map((d: any) => { const dt = new Date(d.date + 'T12:00:00Z'); const on = d.date === day; return (
            <button key={d.date} onClick={() => setDay(d.date)} aria-pressed={on} className={'flex flex-col items-center gap-1 rounded-2xl border p-2 text-[12px] transition-colors ' + (on ? 'border-accent bg-[var(--gold-glow)]' : 'border-[var(--line)] hover:border-accent')}>
              <span className="text-dim">{dt.toLocaleDateString(undefined, { weekday: 'short' })}</span><MoonPhase elongation={elong(dt)} size={30} /><span className="mono">{dt.getUTCDate()}</span><span className="text-[10px] text-dim">{d.slots.length} free</span>
            </button>); })}
        </div>
        <h3 className="eyebrow mt-7 mb-3">Times on this day</h3>
        <div className="flex flex-wrap gap-2">
          {slots.map((s) => <button key={s} disabled={busy || !ready} className="btn !py-2 mono" onClick={() => hold(s)}>{new Date(s).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</button>)}
          {!slots.length && <p className="text-dim">No times left. Try another day.</p>}
        </div>
      </div>
    </div>
  );
}
