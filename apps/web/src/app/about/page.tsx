import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'About' };
export default function About() {
  return (
    <div className="wrap pt-32 pb-10">
      <div className="eyebrow mb-4">About Zenzicly</div>
      <h1 className="display text-[clamp(44px,7vw,100px)] max-w-[16ch]">A small observatory with <em>honest</em> instruments.</h1>
      <div className="prose-z measure mt-10">
        <p>Zenzicly brings three things together: a free, accurate Vedic birth chart, certified gemstones, and courses in the occult sciences. They belong together because the chart is the question and the stone and the study are two ways of answering it.</p>
        <h2>How we compute</h2>
        <p>Charts use the Swiss Ephemeris with the Lahiri ayanamsa and whole-sign houses. Gem recommendations come from a fixed, published rules table: your rising sign decides which planets are friends of your chart. A language model is never allowed to choose a stone.</p>
        <h2>What we promise</h2>
        <p>Every stone shows its treatment, origin and laboratory report in plain words. Readings are reflection, not prediction, and we never claim guaranteed results, cures or financial outcomes. If a stone does not suit your chart, we tell you so, even when that means no sale.</p>
      </div>
    </div>
  );
}
