import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { api, money } from '@/lib/api';
import { BuyBox, FitCheck, PlanetBadge, RitualPreview, Stage } from '@/components/GemDetail';
import GemIcon from '@/components/GemIcon';
import { Reveal } from '@/components/ui';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await api<any>(`/gems/${slug}`);
  return d ? { title: d.gem.title, description: d.gem.description?.slice(0, 160) } : {};
}

export default async function GemPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await api<any>(`/gems/${slug}`, { revalidate: 10 });
  if (!d) notFound();
  const { gem: g, type: t, related, ritual } = d;
  const hex = g.hex_color || t.color_hex;
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: g.title, description: g.description, sku: g.sku, offers: { '@type': 'Offer', priceCurrency: 'USD', price: g.price_usd, availability: g.status === 'available' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut' } };
  const spec: [string, string][] = [['Weight', `${g.carat} ct`], ['Dimensions', g.dim_mm ? `${g.dim_mm} mm` : '-'], ['Cut', g.cut], ['Colour', g.color_grade || '-'], ['Clarity', g.clarity || '-'], ['Origin', g.origin || '-'], ['Treatment', g.treatment === 'none' ? 'None (natural)' : g.treatment], ['Laboratory', g.lab || '-'], ['Report no.', g.certificate_no || '-'], ['Hardness', t.hardness + ' Mohs'], ['SKU', g.sku]];
  return (
    <div className="wrap pt-28 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="text-[13px] text-dim mb-6"><Link href="/gems" className="hover:text-ink">Gems</Link> / <Link href={`/gems?type=${t.slug}`} className="hover:text-ink">{t.name}</Link></nav>
      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="glass overflow-hidden"><Stage hex={hex} cut={g.cut} ior={Number(t.refractive_index)} /></div>
          <p className="text-[12px] text-dim mt-3">Drag to turn the stone. This is a rendered model of the cut and colour: real photographs and a certificate PDF accompany every stone before it ships.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2"><FitCheck typeSlug={t.slug} planet={t.planet} /><RitualPreview type={t} windows={ritual} /></div>
        </div>
        <div className="lg:sticky lg:top-28 h-fit space-y-5">
          <div>
            <div className="flex flex-wrap gap-2 mb-3"><PlanetBadge planet={t.planet} name={t.planet} /><span className="chip">{t.sanskrit_name}</span><span className="chip">{g.treatment === 'none' ? 'Untreated' : `Treated: ${g.treatment}`}</span></div>
            <h1 className="display text-[clamp(34px,4.6vw,64px)]">{g.title}</h1>
          </div>
          <BuyBox gem={{ id: g.id, title: g.title, price_usd: g.price_usd, slug: g.slug, hex, status: g.status }} />
          <div className="glass p-6">
            <div className="eyebrow !text-[10px] mb-3">Specification, as on the certificate</div>
            <dl className="divide-y divide-[var(--line)] text-[14.5px]">{spec.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2"><dt className="text-dim">{k}</dt><dd className="mono text-right capitalize">{v}</dd></div>)}</dl>
          </div>
        </div>
      </div>

      <section className="mt-16 grid gap-10 md:grid-cols-2">
        <Reveal><h2 className="display text-4xl mb-4">The story of the stone</h2><p className="text-dim measure leading-relaxed">{t.story}</p><p className="text-dim measure leading-relaxed mt-4">{g.description}</p></Reveal>
        <Reveal delay={0.1}><h2 className="display text-4xl mb-4">Care</h2><p className="text-dim measure leading-relaxed">{t.care}</p><p className="text-dim text-[13px] mt-5">Guidance in this page is traditional and reflective. It is not medical, legal or financial advice, and no outcome is guaranteed.</p></Reveal>
      </section>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="display text-4xl mb-6">More {t.planet} stones</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r: any) => (
              <Link key={r.id} href={`/gems/${r.slug}`} className="glass block p-5 text-center">
                <div className="grid h-32 place-items-center"><GemIcon hex={r.hex} cut={r.cut} size={96} /></div>
                <div className="mt-3 text-[15px]">{r.title}</div><div className="mono text-dim">{money(r.price_usd)}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
