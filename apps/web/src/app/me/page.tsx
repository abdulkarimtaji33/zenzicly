'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DiamondChart from '@/components/DiamondChart';
import Constellation from '@/components/Constellation';
import { Skeleton } from '@/components/ui';
import { SHAPES } from '@/lib/constellations';
import { call, useZ } from '@/lib/client';

const dt = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function Me() {
  const { user, ready, setUser, theme, setTheme, sound, setSound, say } = useZ();
  const r = useRouter();
  const [d, setD] = useState<{ charts: any[]; orders: any[]; stones: any[]; learning: any[]; bookings: any[] } | null>(null);
  useEffect(() => { if (ready && !user) r.replace('/login?next=/me'); }, [ready, user, r]);
  useEffect(() => {
    if (!user) return;
    Promise.all(['/me/charts', '/me/orders', '/me/stones', '/me/learning', '/me/bookings'].map((p) => call(p))).then(([c, o, s, l, b]) => setD({ charts: c.data || [], orders: o.data || [], stones: s.data || [], learning: l.data || [], bookings: b.data || [] }));
  }, [user]);
  if (!user) return <div className="wrap pt-40"><Skeleton h={200} /></div>;
  const staff = ['admin', 'shop_manager', 'content_editor'].includes(user.role);
  return (
    <div className="wrap pt-32 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="eyebrow mb-3">Your observatory</div><h1 className="display text-[clamp(40px,6vw,88px)]">Hello, <em>{user.name.split(' ')[0]}</em>.</h1></div>
        <div className="flex gap-2">{staff && <Link href="/admin" className="btn">Admin</Link>}<button className="btn" onClick={async () => { await call('/auth/logout', { method: 'POST' }); setUser(null); r.push('/'); }}>Sign out</button></div>
      </div>
      {!d ? <div className="mt-10 grid gap-5 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} h={220} />)}</div> : (
        <div className="mt-12 grid gap-12">
          <section><h2 className="eyebrow mb-4">Saved charts</h2>
            {!d.charts.length ? <p className="text-dim">None yet. <Link className="text-accent underline" href="/chart">Draw your chart</Link>.</p> : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{d.charts.map((c) => {
                const j = typeof c.chart_json === 'string' ? JSON.parse(c.chart_json) : c.chart_json;
                return <div key={c.id} className="glass p-5"><DiamondChart lagnaSignIndex={j.lagna.signIndex} planets={j.planets} animate={false} size={220} /><div className="mt-3 text-[15px]">{c.name}{c.is_primary ? <span className="chip on ml-2">primary</span> : null}</div><div className="text-dim text-[13px]">{j.headline}</div></div>;
              })}</div>)}
          </section>
          <section><h2 className="eyebrow mb-4">My stones and ritual cards</h2>
            {!d.stones.length ? <p className="text-dim">No stones yet. <Link className="text-accent underline" href="/gems">Browse the atelier</Link>.</p> : (
              <div className="grid gap-5 md:grid-cols-2">{d.stones.map((s, i) => { const rj = typeof s.ritual_json === 'string' ? JSON.parse(s.ritual_json) : s.ritual_json; return (
                <Link key={i} href={`/me/orders/${s.number}`} className="glass flex gap-4 p-5"><span className="h-14 w-14 shrink-0 rotate-45 rounded-[26%]" style={{ background: `radial-gradient(circle at 30% 25%, #fffa, ${s.hex} 55%, #0008)` }} /><div><div>{s.title}</div><div className="text-dim text-[13px]">Wear on {rj?.weekday}, {rj?.finger?.toLowerCase()} · best day {rj?.windows?.[0]?.date}</div></div></Link>); })}</div>)}
          </section>
          <section><h2 className="eyebrow mb-4">Learning</h2>
            {!d.learning.length ? <p className="text-dim">You have not started a course. <Link className="text-accent underline" href="/learn">See the Academy</Link>.</p> : (
              <div className="grid gap-5 md:grid-cols-3">{d.learning.map((c) => {
                const pts = (SHAPES[c.constellation] || SHAPES.leo).slice(0, c.total).map(([x, y], i) => ({ x, y, done: i < c.done }));
                return <Link key={c.slug} href={`/learn/${c.slug}`} className="glass block p-5"><Constellation stars={pts} mini label={c.title} /><div className="mt-2">{c.title}</div><div className="mono text-[13px] text-dim">{c.done}/{c.total} lessons{c.certificate ? ` · certificate ${c.certificate}` : ''}</div></Link>; })}</div>)}
          </section>
          <section className="grid gap-12 md:grid-cols-2">
            <div><h2 className="eyebrow mb-4">Orders</h2><div className="grid gap-3">{!d.orders.length && <p className="text-dim">No orders yet.</p>}{d.orders.map((o) => <Link key={o.number} href={`/me/orders/${o.number}`} className="glass flex items-center justify-between p-4"><span className="mono text-[14px]">{o.number}</span><span className="chip">{o.status}</span><span className="mono">${Number(o.total).toLocaleString()}</span></Link>)}</div></div>
            <div><h2 className="eyebrow mb-4">Consultations</h2><div className="grid gap-3">{!d.bookings.length && <p className="text-dim">None booked. <Link className="text-accent underline" href="/consult">Find an astrologer</Link>.</p>}{d.bookings.map((b) => <div key={b.id} className="glass p-4"><div>{b.astrologer}</div><div className="mono text-[13px] text-dim">{dt(b.starts_at)} · {b.status}</div>{b.video_link && <a className="text-accent underline text-[14px]" href={b.video_link} target="_blank" rel="noreferrer">Join video room</a>}</div>)}</div></div>
          </section>
          <section><h2 className="eyebrow mb-4">Settings</h2>
            <div className="glass flex flex-wrap gap-6 p-6 !transform-none">
              <label className="flex items-center gap-3 text-[15px]">Parchment (light) mode <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={theme === 'light'} onChange={(e) => setTheme(e.target.checked ? 'light' : 'dark')} /></label>
              <label className="flex items-center gap-3 text-[15px]">Ambient sound <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={sound} onChange={(e) => { setSound(e.target.checked); call('/auth/me', { method: 'PATCH', json: { sound_on: e.target.checked } }); say(e.target.checked ? 'Sound will be on when audio is available.' : 'Sound off.'); }} /></label>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
