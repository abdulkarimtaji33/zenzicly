'use client';
import { create } from 'zustand';

export interface User { id: number; email: string; name: string; role: string }
export interface CartItem { type: 'gem' | 'course' | 'product' | 'booking'; id: number; title: string; price: number; slug?: string; hex?: string }

/** Fetch against our own origin (nginx or the Next rewrite forwards /api). Retries once through the refresh cookie. */
export async function call<T = any>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<{ ok: boolean; status: number; data: T }> {
  const run = () => fetch('/api' + path, {
    ...init, credentials: 'include',
    headers: { ...(init.json !== undefined ? { 'content-type': 'application/json' } : {}), ...(init.headers || {}) },
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });
  let res = await run();
  if (res.status === 401 && !path.startsWith('/auth/')) {
    const r = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
    if (r.ok) res = await run();
  }
  let data: any = null;
  try { data = await res.json(); } catch { /* empty */ }
  return { ok: res.ok, status: res.status, data };
}

interface State {
  user: User | null; ready: boolean;
  cart: CartItem[]; token: string; cartOpen: boolean;
  theme: 'dark' | 'light'; sound: boolean; accent: string;
  toast: string | null;
  init: () => Promise<void>;
  setUser: (u: User | null) => void;
  add: (i: CartItem) => void; remove: (type: string, id: number) => void; clear: () => void;
  openCart: (b: boolean) => void;
  setTheme: (t: 'dark' | 'light') => void; setSound: (b: boolean) => void; setAccent: (c: string) => void;
  say: (m: string) => void;
}

const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

export const GRAHA_ACCENT: Record<string, string> = {
  Sun: '#F29A3A', Moon: '#DCE3F0', Mars: '#E4573D', Mercury: '#2FBF8F', Jupiter: '#F4C542', Venus: '#F6F1FF', Saturn: '#6E8BFF', Rahu: '#B08A63', Ketu: '#B7A98B',
};

export const useZ = create<State>((set, get) => ({
  user: null, ready: false, cart: [], token: '', cartOpen: false, theme: 'dark', sound: false, accent: '#E9B65C', toast: null,
  async init() {
    if (get().ready) return;
    let token = read<string>('zz_cart_token', '');
    if (!token) { token = crypto.randomUUID().replace(/-/g, ''); write('zz_cart_token', token); }
    const theme = read<'dark' | 'light'>('zz_theme', 'dark');
    const accent = read<string>('zz_accent', '#E9B65C');
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.setProperty('--accent', accent);
    set({ token, theme, accent, cart: read<CartItem[]>('zz_cart', []), sound: read<boolean>('zz_sound', false), ready: true });
    const me = await call<{ user: User }>('/auth/me');
    if (me.ok) set({ user: me.data.user });
  },
  setUser: (user) => set({ user }),
  add: (i) => { const cart = get().cart.filter((c) => !(c.type === i.type && c.id === i.id)).concat(i); write('zz_cart', cart); set({ cart, cartOpen: true }); },
  remove: (type, id) => { const cart = get().cart.filter((c) => !(c.type === type && c.id === id)); write('zz_cart', cart); set({ cart }); },
  clear: () => { write('zz_cart', []); set({ cart: [] }); },
  openCart: (cartOpen) => set({ cartOpen }),
  setTheme: (theme) => { write('zz_theme', theme); document.documentElement.dataset.theme = theme; set({ theme }); },
  setSound: (sound) => { write('zz_sound', sound); set({ sound }); },
  setAccent: (accent) => { write('zz_accent', accent); document.documentElement.style.setProperty('--accent', accent); set({ accent }); },
  say: (toast) => { set({ toast }); setTimeout(() => get().toast === toast && set({ toast: null }), 3800); },
}));
