import type { Metadata } from 'next';
import { api } from '@/lib/api';
import AddProduct from './AddProduct';
import { Reveal } from '@/components/ui';

export const metadata: Metadata = { title: 'Settings and rituals', description: 'Ring and pendant settings, stone energization and wearing kits.' };
export const dynamic = 'force-dynamic';

export default async function Shop() {
  const list = (await api<any[]>('/products', { revalidate: 30 })) || [];
  return (
    <div className="wrap pt-32 pb-10">
      <div className="eyebrow mb-4">Settings and rituals</div>
      <h1 className="display text-[clamp(44px,7vw,100px)] max-w-[14ch]">Everything to <em>wear</em> it well.</h1>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 0.06}>
            <div className="glass flex h-full flex-col justify-between p-6">
              <div><div className="eyebrow !text-[10px]">{p.kind}</div><h2 className="display text-2xl mt-2 leading-tight">{p.title}</h2><p className="text-dim text-[14px] mt-3">{p.description}</p></div>
              <div className="mt-6 flex items-center justify-between"><span className="mono text-xl">${Number(p.price_usd)}</span><AddProduct p={p} /></div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
