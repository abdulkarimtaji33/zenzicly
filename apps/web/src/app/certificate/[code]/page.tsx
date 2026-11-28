import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { api } from '@/lib/api';
import Constellation from '@/components/Constellation';
import { SHAPES } from '@/lib/constellations';

export const metadata: Metadata = { title: 'Certificate verification', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function Cert({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = await api<any>(`/certificates/${code}`, { revalidate: 60 });
  if (!c) notFound();
  const stars = (SHAPES[c.constellation] || SHAPES.leo).map(([x, y]) => ({ x, y, done: true }));
  return (
    <div className="wrap pt-32 pb-20 grid place-items-center">
      <div className="w-full max-w-3xl rounded-[28px] p-1" style={{ background: 'linear-gradient(135deg,#fce7a2,#a8742a,#fce7a2)' }}>
        <div className="rounded-[26px] bg-[var(--void)] p-10 md:p-16 text-center">
          <div className="eyebrow">Zenzicly Academy &middot; verified certificate</div>
          <p className="mt-8 text-dim">This certifies that</p>
          <h1 className="display text-[clamp(40px,7vw,88px)] gold-text my-3">{c.student}</h1>
          <p className="text-dim">has completed</p>
          <h2 className="display text-[clamp(28px,4vw,48px)] mt-2">{c.course}</h2>
          <div className="mx-auto mt-8 max-w-sm"><Constellation stars={stars} burst label="Completed constellation" /></div>
          <div className="mt-6 mono text-[13px] text-dim">Issued {new Date(c.issued_at.replace(' ', 'T') + 'Z').toLocaleDateString(undefined, { dateStyle: 'long' })} &middot; Code {c.code}</div>
        </div>
      </div>
    </div>
  );
}
