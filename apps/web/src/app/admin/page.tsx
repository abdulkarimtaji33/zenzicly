'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Odometer, Skeleton } from '@/components/ui';
import { call, useZ } from '@/lib/client';

const TABS = ['Dashboard', 'Orders', 'Gems', 'Courses', 'Bookings', 'Users', 'Audit'] as const;
type Tab = (typeof TABS)[number];
const STATUSES = ['paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
const dt = (s: string) => (s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '-');

function useData<T>(path: string | null) {
  const [d, setD] = useState<T | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => { if (!path) return; call(path).then((r) => (r.ok ? (setD(r.data), setErr('')) : setErr(r.status === 403 ? 'Your role cannot open this section.' : 'Could not load.'))); }, [path]);
  useEffect(() => { setD(null); load(); }, [load]);
  return { d, err, load };
}

function Table({ cols, rows }: { cols: string[]; rows: (string | number | React.ReactNode)[][] }) {
  return <div className="glass scroll-x !transform-none"><table className="t"><thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
}

function Dashboard() {
  const { d, err } = useData<any>('/admin/dashboard');
  if (err) return <p className="text-dim">{err}</p>;
  if (!d) return <Skeleton h={200} />;
  const cards = [['Revenue', d.revenue, '$'], ['Orders', d.orders, ''], ['To ship', d.toShip, ''], ['Customers', d.users, ''], ['Enrolments', d.enrollments, ''], ['Upcoming bookings', d.upcomingBookings, ''], ['Gems in stock', d.gemsInStock, ''], ['Audit events', d.audit, '']];
  return (
    <>
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">{cards.map(([k, v, p]) => <div key={k as string} className="glass p-5 !transform-none"><div className="eyebrow !text-[10px]">{k}</div><div className="display text-4xl mt-1"><Odometer value={Number(v)} prefix={p as string} /></div></div>)}</div>
      <h3 className="eyebrow mt-10 mb-3">Revenue by line</h3>
      <Table cols={['Line', 'Items sold', 'Revenue']} rows={d.byLine.map((l: any) => [l.item_type, l.n, '$' + Number(l.revenue).toLocaleString()])} />
    </>
  );
}

function Orders() {
  const { d, err, load } = useData<any[]>('/admin/orders');
  const say = useZ((s) => s.say);
  if (err) return <p className="text-dim">{err}</p>;
  if (!d) return <Skeleton h={200} />;
  const upd = async (n: string, body: object) => { const r = await call('/admin/orders/' + n, { method: 'PATCH', json: body }); say(r.ok ? 'Order updated.' : 'Update failed.'); load(); };
  return <Table cols={['Order', 'Customer', 'Placed', 'Total', 'Status', 'Tracking']} rows={d.map((o) => [<span className="mono" key="n">{o.number}</span>, o.email, dt(o.created_at), '$' + Number(o.total).toLocaleString(), <select key="s" className="input !py-1.5 !w-auto" value={o.status} onChange={(e) => upd(o.number, { status: e.target.value })}>{STATUSES.concat(o.status === 'pending' ? ['pending'] : []).map((s) => <option key={s}>{s}</option>)}</select>, <input key="t" className="input !py-1.5 mono" defaultValue={o.tracking || ''} placeholder="tracking no." onBlur={(e) => e.target.value !== (o.tracking || '') && upd(o.number, { tracking: e.target.value })} />])} />;
}

function Gems() {
  const { d, err, load } = useData<any[]>('/admin/gems');
  const types = useData<any[]>('/gem-types');
  const say = useZ((s) => s.say);
  const [f, setF] = useState({ type: 'ruby', carat: '', price: '', treatment: 'none', origin: '', lab: 'GIA', certificate_no: '', cut: 'oval', color_grade: '', clarity: '', description: '' });
  if (err) return <p className="text-dim">{err}</p>;
  const add = async (e: React.FormEvent) => { e.preventDefault(); const r = await call('/admin/gems', { method: 'POST', json: { ...f, carat: +f.carat, price: +f.price } }); say(r.ok ? 'Stone added.' : (r.data?.message || 'Could not add')); if (r.ok) { setF({ ...f, carat: '', price: '', certificate_no: '' }); load(); } };
  const patch = async (id: number, body: object) => { await call('/admin/gems/' + id, { method: 'PATCH', json: body }); load(); };
  return (
    <>
      <form onSubmit={add} className="glass mb-8 grid gap-4 p-6 sm:grid-cols-4 !transform-none">
        <h3 className="display text-3xl sm:col-span-4">Add a stone</h3>
        <div><label className="lbl">Type</label><select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{types.d?.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select></div>
        <div><label className="lbl">Carat</label><input className="input mono" type="number" step="0.01" required value={f.carat} onChange={(e) => setF({ ...f, carat: e.target.value })} /></div>
        <div><label className="lbl">Price (USD)</label><input className="input mono" type="number" required value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></div>
        <div><label className="lbl">Treatment (required)</label><select className="input" value={f.treatment} onChange={(e) => setF({ ...f, treatment: e.target.value })}>{['none', 'heated', 'oiled', 'filled', 'irradiated', 'diffused'].map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label className="lbl">Origin</label><input className="input" value={f.origin} onChange={(e) => setF({ ...f, origin: e.target.value })} /></div>
        <div><label className="lbl">Lab</label><input className="input" value={f.lab} onChange={(e) => setF({ ...f, lab: e.target.value })} /></div>
        <div><label className="lbl">Report number</label><input className="input mono" value={f.certificate_no} onChange={(e) => setF({ ...f, certificate_no: e.target.value })} /></div>
        <div><label className="lbl">Cut</label><select className="input" value={f.cut} onChange={(e) => setF({ ...f, cut: e.target.value })}>{['oval', 'cushion', 'round', 'pear', 'emerald cut', 'cabochon'].map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="sm:col-span-4"><button className="btn btn-gold">Add stone</button></div>
      </form>
      {!d ? <Skeleton h={200} /> : <Table cols={['SKU', 'Stone', 'Carat', 'Price', 'Treatment', 'Status', '']} rows={d.map((g) => [<span className="mono" key="s">{g.sku}</span>, <Link key="l" className="hover:text-accent" href={`/gems/${g.slug}`}>{g.title}</Link>, g.carat, '$' + Number(g.price_usd).toLocaleString(), g.treatment, g.status, g.status === 'archived' || g.status === 'draft' ? <button key="b" className="btn !py-1 !px-3 !text-[12px]" onClick={() => patch(g.id, { status: 'available' })}>Publish</button> : g.status === 'available' ? <button key="b" className="btn !py-1 !px-3 !text-[12px]" onClick={() => patch(g.id, { status: 'archived' })}>Archive</button> : ''])} />}
    </>
  );
}

function Courses() {
  const { d, err, load } = useData<any[]>('/admin/courses');
  if (err) return <p className="text-dim">{err}</p>;
  if (!d) return <Skeleton h={200} />;
  return <Table cols={['Course', 'Science', 'Price', 'Lessons', 'Students', 'Status']} rows={d.map((c) => [c.title, c.science, '$' + c.price_usd, c.lessons, c.students, <select key="s" className="input !py-1.5 !w-auto" value={c.status} onChange={async (e) => { await call('/admin/courses/' + c.id, { method: 'PATCH', json: { status: e.target.value } }); load(); }}><option>published</option><option>draft</option></select>])} />;
}
function Bookings() { const { d, err } = useData<any[]>('/admin/bookings'); if (err) return <p className="text-dim">{err}</p>; if (!d) return <Skeleton h={200} />; return <Table cols={['When', 'Astrologer', 'Customer', 'Status']} rows={d.map((b) => [dt(b.starts_at), b.astrologer, b.email, b.status])} />; }
function Users() { const { d, err } = useData<any[]>('/admin/users'); if (err) return <p className="text-dim">{err}</p>; if (!d) return <Skeleton h={200} />; return <Table cols={['Name', 'Email', 'Role', 'Joined', 'Last login']} rows={d.map((u) => [u.name, u.email, <span className="chip" key="r">{u.role}</span>, dt(u.created_at), dt(u.last_login_at)])} />; }
function Audit() { const { d, err } = useData<any[]>('/admin/audit'); if (err) return <p className="text-dim">{err}</p>; if (!d) return <Skeleton h={200} />; return <Table cols={['When', 'Who', 'Action', 'Detail']} rows={d.map((a) => [dt(a.created_at), a.email || '-', a.action, <code key="d" className="text-[12px] text-dim">{typeof a.detail === 'string' ? a.detail : JSON.stringify(a.detail)}</code>])} />; }

export default function Admin() {
  const { user, ready } = useZ();
  const r = useRouter();
  const [tab, setTab] = useState<Tab>('Dashboard');
  useEffect(() => { if (ready && !user) r.replace('/login?next=/admin'); }, [ready, user, r]);
  if (!user) return <div className="wrap"><Skeleton h={200} /></div>;
  if (!['admin', 'shop_manager', 'content_editor'].includes(user.role)) return <div className="wrap pt-10"><h1 className="display text-5xl">Staff only.</h1><Link className="btn mt-6" href="/me">Back to my account</Link></div>;
  const C = { Dashboard, Orders, Gems, Courses, Bookings, Users, Audit }[tab];
  return (
    <div className="wrap">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><div className="eyebrow mb-2">Admin &middot; {user.role.replace('_', ' ')}</div><h1 className="display text-5xl">Control room</h1></div><Link className="btn" href="/">View site</Link></div>
      <div role="tablist" className="mt-8 mb-8 flex gap-1 overflow-x-auto border-b border-[var(--line)]">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={'px-4 py-2.5 text-[15px] whitespace-nowrap border-b-2 -mb-px ' + (tab === t ? 'border-accent text-ink' : 'border-transparent text-dim')}>{t}</button>)}</div>
      <C />
    </div>
  );
}
