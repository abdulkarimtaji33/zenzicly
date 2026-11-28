'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Lenis from 'lenis';
import StarBackdrop from './StarBackdrop';
import { useGlassPointer } from './ui';
import { call, useZ } from '@/lib/client';

const NAV = [
  { href: '/sky', label: 'Sky' }, { href: '/gems', label: 'Gems' }, { href: '/learn', label: 'Academy' },
  { href: '/consult', label: 'Consult' }, { href: '/journal', label: 'Journal' },
];
const TABS = [
  { href: '/sky', label: 'Sky', icon: '☽' }, { href: '/gems', label: 'Gems', icon: '◇' }, { href: '/learn', label: 'Learn', icon: '✦' },
  { href: '/consult', label: 'Consult', icon: '✵' }, { href: '/me', label: 'Me', icon: '○' },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 select-none" aria-label="Zenzicly home">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="url(#g)" strokeWidth="1.4">
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fce7a2" /><stop offset="1" stopColor="#a8742a" /></linearGradient></defs>
        <circle cx="12" cy="12" r="10" /><path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z" />
      </svg>
      <span className="display text-[22px] tracking-tight">Zenzicly</span>
    </Link>
  );
}

function Nav() {
  const path = usePathname();
  const { cart, openCart, user, theme, setTheme } = useZ();
  const [small, setSmall] = useState(false);
  useEffect(() => { const f = () => setSmall(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  const active = NAV.find((n) => path?.startsWith(n.href))?.href;
  return (
    <header className="fixed top-0 inset-x-0 z-50 flex justify-center pt-3 px-3 pointer-events-none">
      <motion.nav layout transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="glass pointer-events-auto flex items-center gap-2 md:gap-6 !rounded-full pl-5 pr-2 py-2"
        style={{ boxShadow: small ? '0 10px 50px -12px rgba(0,0,0,.6)' : 'none', paddingBlock: small ? 6 : 10 }} aria-label="Primary">
        <Logo />
        <ul className="hidden md:flex items-center gap-1">
          {NAV.map((n) => (
            <li key={n.href} className="relative">
              <Link href={n.href} className="relative block px-3 py-1.5 text-[14px] text-dim hover:text-ink transition-colors" aria-current={active === n.href ? 'page' : undefined}>
                {active === n.href && <motion.span layoutId="orb" className="absolute left-1/2 -bottom-0.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />}
                <span className={active === n.href ? 'text-ink' : ''}>{n.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1 ml-auto">
          <button className="btn !px-3 !py-1.5 !text-[13px] hidden sm:inline-flex" onClick={() => window.dispatchEvent(new Event('zz:palette'))} aria-label="Search">
            <span className="text-dim">Search</span> <span className="mono text-[11px] text-dim">Ctrl K</span>
          </button>
          <button className="btn !px-3 !py-1.5" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle parchment mode">{theme === 'dark' ? '☀' : '☾'}</button>
          <button className="btn !px-3 !py-1.5 relative" onClick={() => openCart(true)} aria-label={`Cart, ${cart.length} items`}>
            <span aria-hidden>{'▣'}</span>
            {cart.length > 0 && <span className="absolute -top-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-accent text-[11px] font-semibold text-black">{cart.length}</span>}
          </button>
          <Link href={user ? '/me' : '/login'} className="btn btn-gold !px-4 !py-1.5 !text-[14px] hidden md:inline-flex">{user ? user.name.split(' ')[0] : 'Sign in'}</Link>
        </div>
      </motion.nav>
    </header>
  );
}

function TabBar() {
  const path = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 glass !rounded-none !rounded-t-3xl border-t border-[var(--line)] pb-[env(safe-area-inset-bottom)]" aria-label="Tabs">
      <ul className="grid grid-cols-5">
        {TABS.map((t) => {
          const on = path?.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link href={t.href} className={'flex flex-col items-center gap-0.5 py-2.5 text-[11px] ' + (on ? 'text-accent' : 'text-dim')} aria-current={on ? 'page' : undefined}>
                <span className="text-lg leading-none">{t.icon}</span>{t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Palette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const r = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const ITEMS = useMemo(() => [
    { l: 'Begin your chart', h: '/chart' }, { l: 'Cosmic Gem Match', h: '/chart' }, { l: 'Sky now', h: '/sky' }, { l: 'Gemstones', h: '/gems' },
    { l: 'Blue sapphire (Neelam)', h: '/gems?type=blue-sapphire' }, { l: 'Ruby (Manik)', h: '/gems?type=ruby' }, { l: 'Emerald (Panna)', h: '/gems?type=emerald' }, { l: 'Yellow sapphire (Pukhraj)', h: '/gems?type=yellow-sapphire' },
    { l: 'Saturn stones', h: '/gems?planet=Saturn' }, { l: 'Academy', h: '/learn' }, { l: 'Tarot course', h: '/learn/tarot-for-clarity' }, { l: 'Vedic astrology course', h: '/learn/vedic-astrology-foundations' },
    { l: 'Book a consultation', h: '/consult' }, { l: "Today's tarot card", h: '/tarot' }, { l: 'Journal', h: '/journal' }, { l: 'My chart and account', h: '/me' }, { l: 'Sign in', h: '/login' },
  ], []);
  const list = ITEMS.filter((i) => i.l.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); } if (e.key === 'Escape') setOpen(false); };
    const o = () => setOpen(true);
    addEventListener('keydown', k); addEventListener('zz:palette', o);
    return () => { removeEventListener('keydown', k); removeEventListener('zz:palette', o); };
  }, []);
  useEffect(() => { if (open) { setQ(''); setSel(0); setTimeout(() => inputRef.current?.focus(), 30); } }, [open]);
  const go = (h: string) => { setOpen(false); r.push(h); };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] grid place-items-start justify-center bg-black/60 pt-[18vh] px-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div role="dialog" aria-label="Search the sky" className="glass w-full max-w-xl p-3" initial={{ y: -16, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: -10, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
            <input ref={inputRef} className="input" placeholder="Search the sky: saturn, neelam, tarot, my chart…" value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }}
              onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); } if (e.key === 'Enter' && list[sel]) go(list[sel].h); }} />
            <ul className="mt-2">
              {list.map((i, n) => (
                <li key={i.l}><button className={'w-full text-left rounded-xl px-4 py-2.5 text-[15px] ' + (n === sel ? 'bg-[var(--gold-glow)] text-ink' : 'text-dim')} onMouseEnter={() => setSel(n)} onClick={() => go(i.h)}>{i.l}</button></li>
              ))}
              {!list.length && <li className="px-4 py-3 text-dim">Nothing under that star.</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Clock({ until }: { until?: string }) {
  const [left, setLeft] = useState('');
  useEffect(() => {
    if (!until) return;
    const f = () => { const s = Math.max(0, Math.floor((new Date(until.endsWith('Z') || until.includes('T') ? until : until.replace(' ', 'T') + 'Z').getTime() - Date.now()) / 1000)); setLeft(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); };
    f(); const t = setInterval(f, 1000); return () => clearInterval(t);
  }, [until]);
  return <span className="mono text-[12px] text-accent">{left}</span>;
}

function CartSheet() {
  const { cart, cartOpen, openCart, remove, token, user } = useZ();
  const [lines, setLines] = useState<any[]>([]);
  const r = useRouter();
  useEffect(() => {
    if (!cartOpen) return;
    call('/cart/price', { method: 'POST', json: { token, items: cart.map((c) => ({ type: c.type, id: c.id })) } }).then((x) => x.ok && setLines(x.data.lines));
  }, [cartOpen, cart, token]);
  const total = lines.reduce((s, l) => s + Number(l.price), 0);
  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div className="fixed inset-0 z-[65] bg-black/55 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => openCart(false)}>
          <motion.aside role="dialog" aria-label="Cart" className="glass absolute right-0 top-0 h-full w-full max-w-md !rounded-none !rounded-l-3xl p-6 flex flex-col"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 180, damping: 26 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h2 className="display text-3xl">Your cart</h2><button className="btn !px-3 !py-1" onClick={() => openCart(false)} aria-label="Close cart">{'✕'}</button></div>
            <hr className="hair my-4" />
            <div className="flex-1 overflow-y-auto space-y-3">
              {!cart.length && <p className="text-dim">Nothing here yet. <Link href="/gems" className="text-accent underline" onClick={() => openCart(false)}>Browse the gems</Link>.</p>}
              {lines.map((l) => (
                <div key={l.type + l.id} className="flex gap-3 items-center rounded-2xl border border-[var(--line)] p-3">
                  <span className="h-10 w-10 rounded-lg shrink-0" style={{ background: l.hex ? `radial-gradient(circle at 30% 30%, #fff8, ${l.hex})` : 'var(--night-3)' }} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px]">{l.title}</div>
                    <div className="text-[12px] text-dim flex gap-2">
                      <span className="mono">${Number(l.price).toLocaleString()}</span>
                      {l.type === 'gem' && (l.ok ? <span>held for <Clock until={l.reservedUntil} /></span> : <span className="text-[#ff8a6b]">hold expired</span>)}
                      {l.type === 'booking' && (l.ok ? <span>held for <Clock until={l.reservedUntil} /></span> : <span className="text-[#ff8a6b]">hold expired</span>)}
                    </div>
                  </div>
                  <button className="text-dim hover:text-ink" onClick={() => { if (l.type === 'gem') call('/cart/release', { method: 'POST', json: { gemId: l.id, token } }); remove(l.type, l.id); }} aria-label={`Remove ${l.title}`}>{'✕'}</button>
                </div>
              ))}
            </div>
            <div className="pt-4">
              <div className="flex justify-between mono text-lg"><span className="text-dim">Subtotal</span><span>${total.toLocaleString()}</span></div>
              <p className="text-[12px] text-dim mt-1">Insured shipping is calculated at checkout. Digital items ship free.</p>
              <button className="btn btn-gold w-full mt-4" disabled={!lines.length || lines.some((l) => !l.ok)} onClick={() => { openCart(false); r.push(user ? '/checkout' : '/login?next=/checkout'); }}>Checkout</button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Toast() {
  const t = useZ((s) => s.toast);
  return (
    <div aria-live="polite" className="fixed top-20 right-0 z-[80] pointer-events-none overflow-hidden w-[min(420px,100vw)] h-24">
      <AnimatePresence>
        {t && (
          <motion.div key={t} className="glass pointer-events-auto absolute right-3 top-2 px-5 py-3 text-[14px]" initial={{ x: 120, y: -20, opacity: 0, rotate: 8 }} animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }} exit={{ x: -80, y: 14, opacity: 0, rotate: 8 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <span className="text-accent mr-2">{'✦'}</span>{t}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Footer() {
  const [email, setEmail] = useState('');
  const say = useZ((s) => s.say);
  return (
    <footer className="relative mt-24 overflow-hidden">
      <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block w-full h-24 md:h-40" aria-hidden>
        <path d="M0 160V96l60-18 40 12 50-30 70 22 40-26 90 34 60-20 50 8 80-38 70 30 60-14 90 24 50-34 80 20 60-10 90 28 60-26 70 12 60-30 70 26 60-8 80 26 50-22 60 14V160Z" fill="var(--night-1)" />
      </svg>
      <div className="bg-night1 pb-28 md:pb-12 -mt-px">
        <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] py-10">
          <div>
            <Logo />
            <p className="text-dim mt-4 max-w-sm text-[15px]">Occult sciences, honestly taught. Certified gemstones, chosen by your sky. Readings are reflection, not guarantees.</p>
            <form className="mt-5 flex gap-2 max-w-sm" onSubmit={async (e) => { e.preventDefault(); const r = await call('/newsletter', { method: 'POST', json: { email } }); say(r.ok ? 'You are on the list.' : 'Please check that email.'); if (r.ok) setEmail(''); }}>
              <input className="input" type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" required />
              <button className="btn btn-gold" type="submit">Join</button>
            </form>
          </div>
          {[['Explore', [['Sky now', '/sky'], ['Your chart', '/chart'], ['Daily tarot', '/tarot'], ['Journal', '/journal']]],
            ['Shop and learn', [['Gemstones', '/gems'], ['Academy', '/learn'], ['Consultations', '/consult']]],
            ['Zenzicly', [['About', '/about'], ['Privacy', '/privacy'], ['Terms and returns', '/terms']]]].map(([h, ls]) => (
            <div key={h as string}>
              <div className="eyebrow mb-3">{h as string}</div>
              <ul className="space-y-2 text-[15px] text-dim">{(ls as string[][]).map(([l, href]) => <li key={href}><Link href={href} className="hover:text-ink">{l}</Link></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="wrap text-[12px] text-dim mono flex flex-wrap gap-x-6 gap-y-1 pt-6 border-t border-[var(--line)]">
          <span>&copy; {new Date().getFullYear()} Zenzicly</span>
          <span>Every stone shows its treatment and certificate. 14-day return window on unworn stones.</span>
        </div>
      </div>
    </footer>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const init = useZ((s) => s.init);
  const path = usePathname();
  useGlassPointer();
  useEffect(() => { init(); }, [init]);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);
  useEffect(() => { scrollTo(0, 0); }, [path]);
  const bare = path?.startsWith('/admin');
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] btn btn-gold">Skip to content</a>
      <StarBackdrop />
      <div className="grain" aria-hidden />
      <Nav />
      <main id="main" className={bare ? 'pt-24 pb-24' : 'pt-0'}>{children}</main>
      {!bare && <Footer />}
      <TabBar />
      <Palette />
      <CartSheet />
      <Toast />
    </>
  );
}
