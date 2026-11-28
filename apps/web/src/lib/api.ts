import { cookies } from 'next/headers';

const INTERNAL = process.env.INTERNAL_API || 'http://127.0.0.1:4800/api';

/** Server-side fetch. Public data is cached briefly; pass auth:true to forward the visitor's cookies. */
export async function api<T = any>(path: string, opts: { auth?: boolean; revalidate?: number } = {}): Promise<T | null> {
  const headers: Record<string, string> = {};
  if (opts.auth) headers.cookie = (await cookies()).toString();
  try {
    const res = await fetch(INTERNAL + path, opts.auth ? { headers, cache: 'no-store' } : { headers, next: { revalidate: opts.revalidate ?? 30 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const money = (n: number | string) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
