'use client';
import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { call, useZ } from '@/lib/client';
import { Skeleton } from '@/components/ui';

function ics(title: string, date: string) {
  const d = date.replace(/-/g, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zenzicly//EN', 'BEGIN:VEVENT', `UID:${d}-${title.length}@zenzicly.com`, `DTSTAMP:${d}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${title}`, 'DESCRIPTION:Wear within the first hour after sunrise.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'wear-your-stone.ics'; a.click();
}

function RitualCard({ item }: { item: any }) {
  const rj = typeof item.ritual_json === 'string' ? JSON.parse(item.ritual_json) : item.ritual_json;
  if (!rj) return null;
  const first = rj.windows?.[0];
  const days = first ? Math.max(0, Math.ceil((new Date(first.date + 'T06:00:00').getTime() - Date.now()) / 86400000)) : null;
  return (
    <motion.div initial={{ opacity: 0, rotateX: 40, y: 60, scale: 0.92 }} animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} style={{ perspective: 1200 }}
      className="relative overflow-hidden rounded-[28px] p-8 text-[#2b1d06]"
    >
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg,#fce7a2,#e9b65c 40%,#b7822f 70%,#f6d98a)' }} />
      <div className="absolute inset-3 rounded-[20px] border border-[#2b1d06]/30" />
      <div className="relative">
        <div className="mono text-[11px] tracking-[0.3em] uppercase opacity-70">Wearing ritual &middot; {rj.planet}</div>
        <h3 className="display text-4xl mt-2" style={{ fontVariationSettings: '"opsz" 144' }}>{item.title.split(',')[0]}</h3>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-[14px]">
          {[['Finger', rj.finger], ['Metal', rj.metal], ['Day', rj.weekday], ['Best first day', first ? new Date(first.date + 'T12:00:00Z').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) : '-']].map(([k, v]) => <div key={k}><dt className="mono text-[10px] tracking-[0.2em] uppercase opacity-60">{k}</dt><dd className="font-medium">{v}</dd></div>)}
        </dl>
        <p className="mt-4 italic text-[15px]">&ldquo;{rj.mantra}&rdquo;</p>
        <p className="mt-1 text-[12px] opacity-70">Chant 108 times, facing east, before wearing. Within the first hour after sunrise.</p>
        {first && <div className="mt-5 flex flex-wrap items-center gap-3"><span className="mono text-[13px]">{days === 0 ? 'Today' : `In ${days} day${days === 1 ? '' : 's'}`}</span><button className="rounded-full bg-[#2b1d06] px-4 py-2 text-[13px] text-[#fce7a2]" onClick={() => ics(`Wear your ${rj.gem}`, first.date)}>Add to calendar</button></div>}
      </div>
    </motion.div>
  );
}

export default function OrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = use(params);
  const { user, ready } = useZ();
  const [d, setD] = useState<any>(null);
  const [nf, setNf] = useState(false);
  useEffect(() => { if (ready && user) call('/me/orders/' + number).then((r) => (r.ok ? setD(r.data) : setNf(true))); }, [ready, user, number]);
  if (ready && !user) return <div className="wrap pt-40"><Link className="btn btn-gold" href={`/login?next=/me/orders/${number}`}>Sign in to see this order</Link></div>;
  if (nf) return <div className="wrap pt-40"><h1 className="display text-5xl">Order not found.</h1></div>;
  if (!d) return <div className="wrap pt-40"><Skeleton h={300} /></div>;
  const o = d.order;
  const gems = d.items.filter((i: any) => i.item_type === 'gem');
  return (
    <div className="wrap pt-32 pb-20">
      <div className="eyebrow mb-3">Order {o.number}</div>
      <h1 className="display text-[clamp(40px,6vw,84px)]">Thank you. <em>{o.status === 'paid' ? 'It is yours.' : o.status}</em></h1>
      <p className="mt-4 text-dim">{o.payment_mode === 'test' ? 'This was a test-mode order: no card was charged.' : 'Your payment was received.'} {o.tracking && <>Tracking: <span className="mono text-ink">{o.tracking}</span></>}</p>
      {gems.length > 0 && <div className="mt-10 grid gap-6 md:grid-cols-2">{gems.map((g: any, i: number) => <RitualCard key={i} item={g} />)}</div>}
      <div className="glass mt-10 p-6 max-w-xl !transform-none">
        <ul className="space-y-2">{d.items.map((i: any, n: number) => <li key={n} className="flex justify-between gap-4 text-[15px]"><span>{i.title}</span><span className="mono">${Number(i.unit_price).toLocaleString()}</span></li>)}</ul>
        <hr className="hair my-4" />
        <div className="flex justify-between text-dim text-[14px]"><span>Shipping</span><span className="mono">${Number(o.shipping).toFixed(2)}</span></div>
        <div className="flex justify-between text-xl mt-1"><span>Total</span><span className="mono">${Number(o.total).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
      </div>
      <div className="mt-8 flex gap-3"><Link className="btn btn-gold" href="/me">My account</Link>{d.items.some((i: any) => i.item_type === 'course') && <Link className="btn" href="/learn">Go to my courses</Link>}</div>
    </div>
  );
}
