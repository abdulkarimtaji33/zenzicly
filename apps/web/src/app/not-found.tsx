import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="wrap grid min-h-[100svh] place-items-center pt-24 text-center">
      <div><div className="eyebrow mb-4">404</div><h1 className="display text-[clamp(48px,9vw,130px)]">Lost in the <em>dark</em>.</h1><p className="mt-4 text-dim">That star is not on our chart.</p><Link href="/" className="btn btn-gold mt-8">Return to the observatory</Link></div>
    </div>
  );
}
