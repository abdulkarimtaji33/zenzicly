'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { call, useZ } from '@/lib/client';

export default function Checkout() {
  const { cart, token, user, ready, clear, say } = useZ();
  const r = useRouter();
  const [lines, setLines] = useState<any[] | null>(null);
  const [a, setA] = useState({ full_name: '', line1: '', line2: '', city: '', region: '', postcode: '', country: '', phone: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { if (ready && !user) r.replace('/login?next=/checkout'); }, [ready, user, r]);
  useEffect(() => { if (!ready) return; call('/cart/price', { method: 'POST', json: { token, items: cart.map((c) => ({ type: c.type, id: c.id })) } }).then((x) => setLines(x.ok ? x.data.lines : [])); }, [ready, cart, token]);
  const physical = !!lines?.some((l) => l.physical);
  const sub = (lines || []).reduce((s, l) => s + Number(l.price), 0);
  const gem = (lines || []).filter((l) => l.type === 'gem').reduce((s, l) => s + Number(l.price), 0);
  const ship = physical ? Math.round(Math.max(18, gem * 0.012) * 100) / 100 : 0;
  const pay = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    const res = await call('/checkout', { method: 'POST', json: { token, items: cart.map((c) => ({ type: c.type, id: c.id })), address: physical ? { ...a, country: a.country.toUpperCase().slice(0, 2) } : undefined } });
    setBusy(false);
    if (!res.ok) { setErr(Array.isArray(res.data?.message) ? res.data.message[0] : res.data?.message || 'Payment could not be completed'); return; }
    if (res.data.mode === 'live') { location.href = res.data.url; return; }
    clear(); say('Order placed.'); r.push(`/me/orders/${res.data.number}?paid=1`);
  };
  const F = (k: keyof typeof a, label: string, extra: object = {}) => <div><label className="lbl" htmlFor={k}>{label}</label><input id={k} className="input" value={a[k]} onChange={(e) => setA({ ...a, [k]: e.target.value })} {...extra} /></div>;
  return (
    <div className="wrap pt-32 pb-20">
      <div className="eyebrow mb-3">Checkout</div>
      <h1 className="display text-[clamp(40px,6vw,84px)] mb-10">New <em>moon</em>, new stone.</h1>
      {/* three steps shown as moon phases */}
      <ol className="mb-10 flex gap-8 text-[13px] text-dim" aria-label="Steps">{['Cart', 'Details', 'Pay'].map((s, i) => <li key={s} className={'flex items-center gap-2 ' + (i === 1 ? 'text-ink' : '')}><span className="text-lg">{['\u{1F311}', '\u{1F313}', '\u{1F315}'][i]}</span>{s}</li>)}</ol>
      {lines && !lines.length && <p className="text-dim">Your cart is empty.</p>}
      {lines && lines.length > 0 && (
        <form onSubmit={pay} className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="grid gap-6">
            {physical && (
              <div className="glass p-6 grid gap-4 sm:grid-cols-2 !transform-none">
                <h2 className="display text-3xl sm:col-span-2">Where should the stone go?</h2>
                {F('full_name', 'Full name', { required: true, autoComplete: 'name' })}{F('phone', 'Phone (for the courier)', { autoComplete: 'tel' })}
                <div className="sm:col-span-2">{F('line1', 'Address', { required: true, autoComplete: 'address-line1' })}</div>
                <div className="sm:col-span-2">{F('line2', 'Apartment, suite (optional)', { autoComplete: 'address-line2' })}</div>
                {F('city', 'City', { required: true })}{F('region', 'State / region')}{F('postcode', 'Postcode')}{F('country', 'Country (2-letter code, e.g. GB)', { required: true, maxLength: 2, placeholder: 'GB' })}
              </div>
            )}
            <div className="glass p-6 !transform-none">
              <h2 className="display text-3xl mb-3">Payment</h2>
              <p className="text-dim text-[14.5px]">Card payments are handled by Stripe. This store is currently in <b className="text-ink">test mode</b>: no card is charged and nothing is shipped, so you can try the whole flow safely.</p>
            </div>
          </div>
          <aside className="glass frame p-6 h-fit lg:sticky lg:top-28 !transform-none">
            <h2 className="display text-3xl mb-4">Summary</h2>
            <ul className="space-y-3 text-[14.5px]">{lines.map((l) => <li key={l.type + l.id} className="flex justify-between gap-4"><span>{l.title}{!l.ok && <b className="text-[#ff8a6b]"> (hold expired)</b>}</span><span className="mono">${Number(l.price).toLocaleString()}</span></li>)}</ul>
            <hr className="hair my-4" />
            <div className="space-y-1 text-[14.5px]"><div className="flex justify-between"><span className="text-dim">Subtotal</span><span className="mono">${sub.toLocaleString()}</span></div>{physical && <div className="flex justify-between"><span className="text-dim">Insured shipping</span><span className="mono">${ship.toFixed(2)}</span></div>}</div>
            <div className="flex justify-between mt-3 text-xl"><span>Total</span><span className="mono">${(sub + ship).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
            {err && <p role="alert" className="mt-3 text-[#ff8a6b] text-[14px]">{err}</p>}
            <button className="btn btn-gold w-full mt-5 !py-4" disabled={busy || lines.some((l) => !l.ok)}>{busy ? 'Placing order…' : 'Place order (test mode)'}</button>
          </aside>
        </form>
      )}
    </div>
  );
}
