'use client';
import { useZ } from '@/lib/client';

export default function AddProduct({ p }: { p: { id: number; title: string; price_usd: number; slug: string; stock: number } }) {
  const { add, say } = useZ();
  return <button className="btn !py-2 !px-4 !text-[13px]" disabled={p.stock < 1} onClick={() => { add({ type: 'product', id: p.id, title: p.title, price: Number(p.price_usd), slug: p.slug }); say('Added to your cart.'); }}>{p.stock < 1 ? 'Sold out' : 'Add'}</button>;
}
