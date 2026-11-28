'use client';
import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import Constellation from '@/components/Constellation';
import { Skeleton } from '@/components/ui';
import { call, useZ } from '@/lib/client';

function QuizDeck({ questions, onSubmit, result }: { questions: { q: string; options: string[] }[]; onSubmit: (a: number[]) => void; result: any }) {
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<number[]>([]);
  const q = questions[i];
  return (
    <div className="max-w-xl" style={{ perspective: 1200 }}>
      <AnimatePresence mode="wait">
        <motion.div key={i} className="glass frame p-7" initial={{ rotateY: -70, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 70, opacity: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 22 }}>
          <div className="eyebrow !text-[10px]">Question {i + 1} of {questions.length}</div>
          <h3 className="display text-3xl mt-2">{q.q}</h3>
          <div className="mt-5 grid gap-2.5" role="radiogroup" aria-label={q.q}>
            {q.options.map((o, n) => <button key={n} role="radio" aria-checked={ans[i] === n} className={'text-left rounded-2xl border px-4 py-3 transition-colors ' + (ans[i] === n ? 'border-accent bg-[var(--gold-glow)]' : 'border-[var(--line)] hover:border-accent')} onClick={() => { const a = [...ans]; a[i] = n; setAns(a); }}>{o}</button>)}
          </div>
          <div className="mt-6 flex justify-between">
            <button className="btn !py-2" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
            {i < questions.length - 1 ? <button className="btn btn-gold !py-2" disabled={ans[i] === undefined} onClick={() => setI(i + 1)}>Next</button> : <button className="btn btn-gold !py-2" disabled={ans.length < questions.length || ans.includes(undefined as never)} onClick={() => onSubmit(ans)}>Submit</button>}
          </div>
          {result && !result.passed && <p role="alert" className="mt-4 text-[#ff8a6b] text-[14px]">Score {result.score}%. You need 60% to pass. Review the lessons and try again.</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function Lesson({ params }: { params: Promise<{ slug: string; pos: string }> }) {
  const { slug, pos } = use(params);
  const p = Number(pos);
  const { user, ready, say } = useZ();
  const r = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [lesson, setLesson] = useState<any>(null);
  const [locked, setLocked] = useState(false);
  const [quiz, setQuiz] = useState<any>(null);
  const [cert, setCert] = useState<string | null>(null);
  const [theatre, setTheatre] = useState(true);
  const load = () => { call('/courses/' + slug).then((x) => x.ok && setCourse(x.data)); };
  useEffect(() => { if (!ready) return; load(); setLesson(null); setLocked(false); setQuiz(null);
    call(`/courses/${slug}/lessons/${p}`).then((x) => (x.ok ? setLesson(x.data.lesson) : x.status === 403 || x.status === 401 ? setLocked(true) : r.replace('/learn/' + slug))); /* eslint-disable-next-line */ }, [ready, user, slug, p]);

  const finish = async (answers?: number[]) => {
    const x = await call(`/courses/${slug}/lessons/${p}/complete`, { method: 'POST', json: { answers } });
    if (!x.ok) { say('Please sign in to save progress.'); return; }
    if (!x.data.passed) { setQuiz(x.data); return; }
    load();
    if (x.data.certificate) { setCert(x.data.certificate); say('Course complete. Your certificate is ready.'); }
    else { say('Star lit.'); if (course && p < course.lessons.length) r.push(`/learn/${slug}/${p + 1}`); }
  };

  const stars = course?.lessons.map((l: any) => ({ x: Number(l.star_x), y: Number(l.star_y), done: course.done.includes(l.id), locked: !course.enrolled && !l.is_preview, title: l.title, pos: l.position, minutes: l.duration_min, kind: l.kind })) || [];
  return (
    <div className={'min-h-[100svh] transition-colors duration-700 ' + (theatre ? 'bg-[var(--void)]' : '')}>
      {theatre && <div className="fixed inset-0 -z-[5] bg-[var(--void)]" aria-hidden />}
      <div className="wrap pt-28 pb-24 grid gap-10 lg:grid-cols-[1fr_340px]">
        <article>
          <Link href={`/learn/${slug}`} className="text-[13px] text-dim hover:text-ink">&larr; {course?.course.title || 'Course'}</Link>
          {!lesson && !locked && <div className="mt-6"><Skeleton h={360} /></div>}
          {locked && (
            <div className="glass frame mt-8 p-10 text-center max-w-xl">
              <h1 className="display text-4xl">This star is not lit yet.</h1>
              <p className="text-dim mt-3">Enroll to open this lesson. The first lesson of every course is a free preview.</p>
              <Link href={user ? `/learn/${slug}` : `/login?next=/learn/${slug}/${p}`} className="btn btn-gold mt-6">{user ? 'See the course' : 'Sign in'}</Link>
            </div>
          )}
          {lesson && (
            <>
              <div className="eyebrow mt-6">Lesson {lesson.position} &middot; {lesson.kind === 'quiz' ? 'quiz' : `${lesson.duration_min} min`}</div>
              <h1 className="display text-[clamp(34px,5vw,68px)] mt-2 max-w-[20ch]">{lesson.title}</h1>
              {lesson.video && <video className="mt-8 w-full rounded-2xl" controls src={lesson.video} />}
              {lesson.kind !== 'quiz' && lesson.body && <div className="prose-z measure mt-8">{lesson.body.split('\n\n').map((t: string, i: number) => <p key={i}>{t}</p>)}</div>}
              {lesson.kind === 'quiz' && lesson.questions && <div className="mt-8"><p className="text-dim mb-5">{lesson.body}</p><QuizDeck questions={lesson.questions} result={quiz} onSubmit={(a) => finish(a)} /></div>}
              {lesson.kind !== 'quiz' && <div className="mt-10 flex gap-3">{user && course?.enrolled ? <button className="btn btn-gold !px-8 !py-3.5" onClick={() => finish()}>{course.done.includes(lesson.id) ? 'Next lesson' : 'Mark complete and light the star'}</button> : <Link className="btn btn-gold" href={`/learn/${slug}`}>Enroll to track progress</Link>}</div>}
            </>
          )}
          {cert && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass frame mt-10 p-8 max-w-xl text-center" style={{ boxShadow: '0 0 120px -20px var(--accent)' }}>
              <div className="eyebrow">Constellation complete</div><h2 className="display text-4xl mt-2">Your certificate is ready.</h2>
              <Link className="btn btn-gold mt-5" href={`/certificate/${cert}`}>Open certificate</Link>
            </motion.div>
          )}
        </article>
        <aside className="lg:sticky lg:top-28 h-fit">
          <div className="glass p-5"><div className="eyebrow !text-[10px] mb-2">Your constellation</div>{course && <Constellation stars={stars} mini active={p} onSelect={(s) => r.push(`/learn/${slug}/${s.pos}`)} label="Lesson map" />}</div>
          <button className="btn mt-4 w-full !py-2.5 text-[13px]" onClick={() => setTheatre(!theatre)}>{theatre ? 'Leave theatre mode' : 'Theatre mode'}</button>
        </aside>
      </div>
    </div>
  );
}
