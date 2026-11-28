'use client';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { call, useZ } from '@/lib/client';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const sp = useSearchParams();
  const r = useRouter();
  const next = sp.get('next') && sp.get('next')!.startsWith('/') ? sp.get('next')! : '/me';
  const { setUser, say } = useZ();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    const res = await call(mode === 'login' ? '/auth/login' : '/auth/register', { method: 'POST', json: mode === 'login' ? { email: f.email, password: f.password } : f });
    setBusy(false);
    if (!res.ok) { setErr(Array.isArray(res.data?.message) ? res.data.message[0] : res.data?.message || 'Something went wrong'); return; }
    setUser(res.data.user); say(`Welcome${res.data.user.name ? ', ' + res.data.user.name.split(' ')[0] : ''}.`); r.push(next);
  };
  return (
    <div className="wrap grid min-h-[100svh] place-items-center pt-28 pb-20">
      <form onSubmit={submit} className="glass frame w-full max-w-md p-8 grid gap-5">
        <div><div className="eyebrow mb-2">{mode === 'login' ? 'Welcome back' : 'Join Zenzicly'}</div><h1 className="display text-5xl">{mode === 'login' ? <>Sign <em>in</em></> : <>Create your <em>account</em></>}</h1></div>
        {mode === 'register' && <div><label className="lbl" htmlFor="n">Name</label><input id="n" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={80} autoComplete="name" /></div>}
        <div><label className="lbl" htmlFor="e">Email</label><input id="e" className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required autoComplete="email" /></div>
        <div><label className="lbl" htmlFor="p">Password {mode === 'register' && <span className="normal-case tracking-normal">(8+ characters)</span>}</label><input id="p" className="input" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required minLength={mode === 'register' ? 8 : 1} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></div>
        {err && <p role="alert" className="text-[#ff8a6b] text-[14px]">{err}</p>}
        <button className="btn btn-gold !py-3.5" disabled={busy}>{busy ? 'One moment…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        <p className="text-[14px] text-dim text-center">{mode === 'login' ? <>New here? <Link className="text-accent underline" href={`/register?next=${encodeURIComponent(next)}`}>Create an account</Link></> : <>Have an account? <Link className="text-accent underline" href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></>}</p>
      </form>
    </div>
  );
}
