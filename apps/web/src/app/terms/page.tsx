import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Terms and returns' };
export default function Terms() {
  return (
    <div className="wrap pt-32 pb-10">
      <div className="eyebrow mb-4">Terms and returns</div>
      <h1 className="display text-[clamp(44px,7vw,100px)]">Plain <em>terms</em>.</h1>
      <div className="prose-z measure mt-10">
        <p>Zenzicly content, readings and consultations are for reflection and education. They are not medical, legal or financial advice, and no outcome is promised.</p>
        <h2>Gemstones</h2>
        <p>Each stone is a single, one-of-a-kind item. Treatment and laboratory details are shown on every listing. You may return an unworn stone in its original condition within 14 days of delivery for a refund of the stone price. Insured shipping is non-refundable unless the item was not as described.</p>
        <h2>Reservations</h2>
        <p>Holding a stone reserves it for 15 minutes. Holds are released automatically if checkout is not completed.</p>
        <h2>Courses</h2>
        <p>Courses are digital and start immediately, so they are not refundable once you have completed more than two lessons. If a course does not meet its description, contact us within 7 days.</p>
        <h2>Consultations</h2>
        <p>You can reschedule up to 24 hours before a session. Sessions cancelled later, or missed, are not refunded.</p>
        <h2>Test mode</h2>
        <p>While the store shows &ldquo;test mode&rdquo;, no payment is taken and nothing ships.</p>
      </div>
    </div>
  );
}
