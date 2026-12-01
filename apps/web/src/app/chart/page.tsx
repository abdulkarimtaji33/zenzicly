'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import BirthForm, { type BirthValue } from '@/components/BirthForm';
import DiamondChart from '@/components/DiamondChart';
import { Glyph, PLANET_COLOR, SANSKRIT, Reveal } from '@/components/ui';
import { GRAHA_ACCENT, call, useZ } from '@/lib/client';

const NUM: Record<number, string> = { 1: 'The Leader', 2: 'The Diplomat', 3: 'The Communicator', 4: 'The Builder', 5: 'The Adventurer', 6: 'The Nurturer', 7: 'The Seeker', 8: 'The Achiever', 9: 'The Humanitarian' };
const TABS = ['Overview', 'Planets', 'Dasha', 'Numbers', 'Gem match'] as const;

function Typed({ text, speed = 28 }: { text: string; speed?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); const t = setInterval(() => setN((x) => (x >= text.length ? (clearInterval(t), x) : x + 1)), speed); return () => clearInterval(t); }, [text, speed]);
  return <>{text.slice(0, n)}<span className="opacity-60">{n < text.length ? '▌' : ''}</span></>;
}

function DashaRiver({ periods }: { periods: any[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector<HTMLElement>("[data-now]")?.scrollIntoView({ inline: "center", block: "nearest" }); }, [periods]);
  return (
    <div ref={ref} className="scroll-x pt-5 pb-4 -mx-1 px-1">
      <div className="flex gap-3 w-max">
        {periods.map((p) => (
          <div key={p.planet + p.startDate} data-now={p.isCurrent ? "1" : undefined} className="relative w-[138px] shrink-0 rounded-2xl border p-4" style={{ borderColor: p.isCurrent ? PLANET_COLOR[p.planet] : "var(--line)", background: p.isCurrent ? `linear-gradient(180deg, ${PLANET_COLOR[p.planet]}33, transparent)` : "transparent", boxShadow: p.isCurrent ? `0 0 40px -8px ${PLANET_COLOR[p.planet]}` : "none" }}>
            {p.isCurrent && <span className="absolute -top-3 left-3 whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 mono text-[10px] font-semibold uppercase tracking-wider text-black">You are here</span>}
            <div className="flex items-center gap-2"><Glyph planet={p.planet} size={22} /><span className="text-[16px]">{p.planet}</span></div>
            <div className="mono mt-3 whitespace-nowrap text-[13px]">{p.startDate.slice(0, 4)} – {p.endDate.slice(0, 4)}</div>
            <div className="mono whitespace-nowrap text-[12px] text-dim">{Number(p.years).toFixed(1)} years</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GemMatch({ picks, minCaratNote }: { picks: any[]; minCaratNote: string }) {
  const primary = picks.find((p) => p.role === 'primary');
  const support = picks.filter((p) => p.role === 'support');
  const avoid = picks.filter((p) => p.role === 'avoid');
  const consult = picks.filter((p) => p.role === 'consult');
  const Card = ({ p, tone }: { p: any; tone: 'primary' | 'support' | 'avoid' | 'consult' }) => (
    <div className={'glass p-6 ' + (tone === 'avoid' ? 'opacity-70' : '')} style={tone === 'primary' ? { boxShadow: '0 0 80px -20px var(--accent)' } : undefined}>
      <div className="flex items-start gap-4">
        <div className="relative h-16 w-16 shrink-0 rotate-45 rounded-[26%]" style={{ background: `radial-gradient(circle at 30% 25%, #fffa, ${p.gemType.color_hex} 55%, #0008)`, filter: tone === 'avoid' ? 'grayscale(1)' : 'none' }}>
          {tone === 'avoid' && <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-45" stroke="#05060b" strokeWidth="2" fill="none"><path d="M10 14 L30 30 L22 40 L44 54" /></svg>}
        </div>
        <div>
          <div className="eyebrow !text-[10px]">{tone === 'primary' ? 'Your primary stone' : tone === 'support' ? 'Supporting stone' : tone === 'avoid' ? 'Best avoided' : 'By consultation only'}</div>
          <h3 className="display text-3xl">{p.gemType.name}</h3>
          <div className="text-dim text-[13px]"><span className="font-[family-name:var(--font-display)]">{p.gemType.sanskrit_name}</span> &middot; <Glyph planet={p.planet} size={13} /> {p.planet}</div>
        </div>
      </div>
      <p className="mt-4 text-[15px] text-dim">{p.reason}</p>
      {tone !== 'avoid' && tone !== 'consult' && (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
            {[['Wear on', p.gemType.finger], ['Metal', p.gemType.metal], ['Day', p.gemType.weekday], ['From', `${p.minCarat} ct (for your weight)`]].map(([k, v]) => <div key={k}><dt className="eyebrow !text-[10px]">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/gems?type=${p.gemSlug}&minCarat=${p.minCarat}`} className="btn btn-gold !py-2.5">{p.stock.length ? `Show ${p.stock.length}+ real stones` : 'See this stone'}</Link>
            <Link href={`/consult`} className="btn !py-2.5">Ask an astrologer</Link>
          </div>
        </>
      )}
      {tone === 'consult' && <Link href="/consult" className="btn mt-4 !py-2.5">Book a consultation</Link>}
    </div>
  );
  return (
    <div>
      <p className="text-dim max-w-2xl mb-8">These recommendations come from a fixed rules table (your rising sign decides which planets help you), not from a language model. {minCaratNote}</p>
      {primary && <Reveal><Card p={primary} tone="primary" /></Reveal>}
      <div className="mt-5 grid gap-5 md:grid-cols-2">{support.map((p) => <Reveal key={p.planet}><Card p={p} tone="support" /></Reveal>)}</div>
      {avoid.length > 0 && <><h3 className="eyebrow mt-12 mb-4">Stones to avoid for this chart</h3><div className="grid gap-5 md:grid-cols-2">{avoid.map((p) => <Card key={p.planet} p={p} tone="avoid" />)}</div></>}
      <h3 className="eyebrow mt-12 mb-4">Node stones</h3>
      <div className="grid gap-5 md:grid-cols-2">{consult.map((p) => <Card key={p.planet} p={p} tone="consult" />)}</div>
    </div>
  );
}

export default function ChartPage() {
  const [phase, setPhase] = useState<'form' | 'reveal' | 'result'>('form');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [res, setRes] = useState<any>(null);
  const [form, setForm] = useState<BirthValue | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const { user, setAccent, say } = useZ();
  const [saved, setSaved] = useState(false);

  useEffect(() => { try { const j = sessionStorage.getItem('zz_last_chart'); if (j) { const o = JSON.parse(j); setRes(o.res); setForm(o.form); setPhase('result'); } } catch { /* none */ } }, []);

  const go = async (v: BirthValue) => {
    setBusy(true); setErr('');
    const r = await call('/gems/match', { method: 'POST', json: { name: v.name, date: v.date, time: v.time, cityId: v.cityId, weightKg: v.weightKg } });
    setBusy(false);
    if (!r.ok) { setErr(r.data?.message || 'We could not read that sky. Please check the details.'); return; }
    setRes(r.data); setForm(v);
    try { sessionStorage.setItem('zz_last_chart', JSON.stringify({ res: r.data, form: v })); } catch { /* ok */ }
    const seen = localStorage.getItem('zz_seen_reveal');
    localStorage.setItem('zz_seen_reveal', '1');
    setPhase('reveal'); setTab('Overview'); setSaved(false);
    setTimeout(() => setPhase('result'), seen ? 2600 : 7200);
  };

  const c = res?.chart;
  const lagnaIdx = c?.lagna?.signIndex ?? 0;
  const planets = useMemo(() => (c ? c.planets.map((p: any) => ({ ...p })) : []), [c]);

  const save = async () => {
    if (!user) { say('Sign in to keep your chart.'); location.href = '/login?next=/chart'; return; }
    const r = await call('/me/charts', { method: 'POST', json: { name: form!.name, date: form!.date, time: form!.time, cityId: form!.cityId } });
    if (r.ok) { setSaved(true); setAccent(GRAHA_ACCENT[c.lagnaLord] || '#E9B65C'); say(`Saved. The site now follows your ${c.lagnaLord}.`); } else say('Could not save the chart.');
  };

  return (
    <div className="wrap pt-32 pb-20 min-h-[100svh]">
      <AnimatePresence mode="wait">
        {phase === 'form' && (
          <motion.div key="form" exit={{ opacity: 0, y: -20 }} className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="lg:sticky lg:top-28">
              <div className="eyebrow mb-4">Your birth moment</div>
              <h1 className="display text-[clamp(44px,7vw,100px)]">Draw your <em>chart</em>.</h1>
              <p className="mt-5 text-dim max-w-md">Free, instant and private. We compute your sidereal chart with the Swiss Ephemeris, then show which gemstones suit it.</p>
              {err && <p role="alert" className="mt-4 text-[#ff8a6b]">{err}</p>}
            </div>
            <BirthForm onSubmit={go} busy={busy} />
          </motion.div>
        )}
        {phase === 'reveal' && c && (
          <motion.div key="reveal" className="fixed inset-0 z-[55] grid place-items-center bg-[var(--void)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <div className="w-full max-w-xl px-6 text-center">
              <div className="eyebrow mb-3">{form?.name} &middot; {form?.date} {form?.time}</div>
              <DiamondChart lagnaSignIndex={lagnaIdx} planets={planets} size={520} />
              <motion.p className="display text-[clamp(22px,3.5vw,36px)] mt-4 min-h-[2.4em]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.2 }}><Typed text={c.headline} /></motion.p>
              <button className="btn mt-4 !py-2" onClick={() => setPhase('result')}>Skip</button>
            </div>
          </motion.div>
        )}
        {phase === 'result' && c && (
          <motion.div key="result" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <div className="eyebrow mb-3">{form?.name} &middot; {c.place}</div>
            <h1 className="display text-[clamp(38px,6vw,84px)] max-w-[20ch]">{c.headline}</h1>
            <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(280px,440px)_1fr]">
              <div className="glass frame p-5 h-fit lg:sticky lg:top-28"><DiamondChart lagnaSignIndex={lagnaIdx} planets={planets} animate={false} />
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="btn btn-gold !py-2.5" onClick={save} disabled={saved}>{saved ? 'Saved' : 'Save this chart'}</button>
                  <button className="btn !py-2.5" onClick={() => { sessionStorage.removeItem('zz_last_chart'); setPhase('form'); }}>New chart</button>
                </div>
              </div>
              <div>
                <div role="tablist" className="flex gap-1 overflow-x-auto pb-2 mb-6 border-b border-[var(--line)]">
                  {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'relative px-4 py-2.5 text-[15px] whitespace-nowrap ' + (tab === t ? 'text-ink' : 'text-dim')} onClick={() => setTab(t)}>{t}{tab === t && <motion.span layoutId="tabline" className="absolute inset-x-3 -bottom-px h-0.5 bg-accent" />}</button>)}
                </div>
                {tab === 'Overview' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[['Rising sign (lagna)', `${c.lagna.sign} ${Math.floor(c.lagna.degreeInSign)}°`], ['Lagna lord', c.lagnaLord], ['Moon', `${c.moon.sign} · ${c.moon.nakshatra.name} pada ${c.moon.nakshatra.pada}`], ['Birth dasha', c.dasha.lordAtBirth]].map(([k, v]) => (
                      <div key={k} className="glass p-5"><div className="eyebrow !text-[10px]">{k}</div><div className="display text-3xl mt-1">{v}</div></div>
                    ))}
                    <div className="glass p-5 sm:col-span-2 text-dim text-[15px]">Your lagna lord is <span className="text-ink">{c.lagnaLord}</span> {SANSKRIT[c.lagnaLord]}. It is the planet most aligned with you, and the starting point for choosing a stone. Open <button className="text-accent underline" onClick={() => setTab('Gem match')}>Gem match</button> to see your recommendations.</div>
                  </div>
                )}
                {tab === 'Planets' && (
                  <div className="scroll-x"><table className="t"><thead><tr><th>Planet</th><th>Sign</th><th>Degree</th><th>House</th><th>State</th></tr></thead><tbody>
                    {c.planets.map((p: any) => <tr key={p.planet}><td><Glyph planet={p.planet} size={16} /> {p.planet}</td><td>{p.sign}</td><td className="mono">{p.degreeInSign.toFixed(2)}&deg;</td><td className="mono">{p.house}</td><td className="text-dim">{[...(p.dignity || []).filter((d: string) => d !== 'neutral'), p.isRetrograde && !['Rahu', 'Ketu'].includes(p.planet) ? 'retrograde' : ''].filter(Boolean).join(', ') || '-'}</td></tr>)}
                  </tbody></table></div>
                )}
                {tab === 'Dasha' && <><p className="text-dim mb-6 max-w-xl">Vimshottari dasha: the 120-year sequence of planetary periods, counted from your Moon&apos;s nakshatra.</p><DashaRiver periods={c.dasha.periods} /></>}
                {tab === 'Numbers' && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    {[['Birth number', c.numerology.birthNumber], ['Life path', c.numerology.lifePath], ['Name number', c.numerology.name?.single]].filter((x) => x[1]).map(([k, v]) => (
                      <div key={k as string} className="glass p-6 text-center"><div className="eyebrow !text-[10px]">{k}</div><div className="display text-7xl text-accent">{v}</div><div className="text-dim text-[14px]">{NUM[v as number]}</div></div>
                    ))}
                  </div>
                )}
                {tab === 'Gem match' && <GemMatch picks={res.picks} minCaratNote={`Minimum sizes assume about ${form?.weightKg} kg body weight.`} />}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
