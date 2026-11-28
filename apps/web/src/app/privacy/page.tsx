import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Privacy' };
export default function Privacy() {
  return (
    <div className="wrap pt-32 pb-10">
      <div className="eyebrow mb-4">Privacy</div>
      <h1 className="display text-[clamp(44px,7vw,100px)]">Your birth data is <em>yours</em>.</h1>
      <div className="prose-z measure mt-10">
        <p>Birth date, time and place are sensitive. We use them only to compute your chart. A chart you do not save is not stored on our servers. Birth details never appear in a web address.</p>
        <h2>What we store</h2>
        <p>If you create an account we store your name, email, a salted password hash, the charts you choose to save, your orders, enrolments and bookings. Login sessions use secure, HTTP-only cookies.</p>
        <h2>Your controls</h2>
        <p>You can delete any saved chart from your account. To export or delete your account and data, email us from the address on your account and we will complete the request. Orders are kept in anonymised form for accounting.</p>
        <h2>Payments</h2>
        <p>Card details are handled entirely by Stripe and never touch our servers.</p>
      </div>
    </div>
  );
}
