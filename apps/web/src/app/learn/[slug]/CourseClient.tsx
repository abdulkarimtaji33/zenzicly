'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Constellation from '@/components/Constellation';
import { Reveal } from '@/components/ui';
import { SCIENCE_LABEL } from '@/lib/constellations';
import { call, useZ } from '@/lib/client';

export default function CourseClient({ slug, initial }: { slug: string; initial: any }) {
  const [d, setD] = useState(initial);
  const { user, ready, add, say, openCart } = useZ();
  const r = useRouter();
  useEffect(() => { if (ready) call('/courses/' + slug).then((x) => x.ok && setD(x.data)); }, [ready, user, slug]);
  const c = d.course;
  const free = Number(c.price_usd) === 0;
  const next = d.lessons.find((l: any) => !d.done.includes(l.id)) || d.lessons[0];
  const stars = d.lessons.map((l: any) => ({ x: Number(l.star_x), y: Number(l.star_y), done: d.done.includes(l.id), locked: !d.enrolled && !l.is_preview, title: l.title, pos: l.position, minutes: l.duration_min, kind: l.kind }));
  const complete = d.done.length === d.lessons.length && d.lessons.length > 0;
  const enroll = async () => {
    if (!user) { r.push(`/login?next=/learn/${slug}`); return; }
    if (free) { const x = await call(`/courses/${slug}/enroll`, { method: 'POST' }); if (x.ok) { say('You are enrolled.'); setD({ ...d, enrolled: true }); } return; }
    add({ type: 'course', id: c.id, title: c.title, price: Number(c.price_usd), slug }); say('Added to your cart.');
  };
  return (
    <div className="wrap pt-32 pb-10">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <div className="eyebrow mb-4">{SCIENCE_LABEL[c.science] || c.science} &middot; {c.level} &middot; with {c.instructor}</div>
          <h1 className="display text-[clamp(40px,6.4vw,96px)]">{c.title}</h1>
          <p className="mt-5 text-dim text-lg max-w-lg">{c.subtitle}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {d.enrolled ? <Link className="btn btn-gold !px-8 !py-4" href={`/learn/${slug}/${next.position}`}>{d.done.length ? 'Continue' : 'Start'} lesson {next.position}</Link>
              : <button className="btn btn-gold !px-8 !py-4" onClick={enroll}>{free ? 'Enroll free' : `Enroll · $${Number(c.price_usd)}`}</button>}
            {!d.enrolled && d.lessons.some((l: any) => l.is_preview) && <Link className="btn !py-4" href={`/learn/${slug}/1`}>Watch the free preview</Link>}
            {!d.enrolled && !free && <button className="text-[14px] text-dim underline" onClick={() => openCart(true)}>View cart</button>}
          </div>
          {d.certificate && <p className="mt-5 text-[15px]">You completed this course. <Link className="text-accent underline" href={`/certificate/${d.certificate}`}>See your certificate</Link></p>}
        </div>
        <div className="glass frame p-6">
          <Constellation stars={stars} burst={complete} onSelect={(s) => (d.enrolled || !s.locked) && r.push(`/learn/${slug}/${s.pos}`)} label={`${c.title} constellation`} />
          <div className="mono mt-2 text-center text-[12px] text-dim">{d.done.length} of {d.lessons.length} stars lit</div>
        </div>
      </div>

      <div className="mt-20 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <Reveal>
          <h2 className="display text-4xl mb-5">Syllabus</h2>
          <ol className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {d.lessons.map((l: any) => {
              const done = d.done.includes(l.id), locked = !d.enrolled && !l.is_preview;
              return (
                <li key={l.id}>
                  <Link href={locked ? '#' : `/learn/${slug}/${l.position}`} onClick={(e) => locked && e.preventDefault()} className={'flex items-center gap-4 py-4 ' + (locked ? 'opacity-55 cursor-not-allowed' : 'hover:bg-[var(--gold-glow)]')}>
                    <span className={'grid h-8 w-8 place-items-center rounded-full border text-[13px] mono ' + (done ? 'bg-accent text-black border-accent' : 'border-[var(--line)]')}>{done ? '✓' : l.position}</span>
                    <span className="flex-1">{l.title}{l.is_preview && !d.enrolled && <span className="chip ml-3 !text-[10px]">free preview</span>}</span>
                    <span className="mono text-[12px] text-dim">{l.kind === 'quiz' ? 'quiz' : `${l.duration_min} min`}</span>
                    {locked && <span aria-label="locked">{'\u{1F512}'}</span>}
                  </Link>
                </li>
              );
            })}
          </ol>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="display text-4xl mb-5">What you will be able to do</h2>
          <ul className="space-y-3">{(c.outcomes || []).map((o: string) => <li key={o} className="flex gap-3 text-[15.5px]"><span className="text-accent">{'✦'}</span>{o}</li>)}</ul>
          <p className="mt-8 text-dim text-[15px] leading-relaxed">{c.description}</p>
        </Reveal>
      </div>
    </div>
  );
}
