import { pageMetadata } from '@/lib/seo';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CareerPosition } from '@/components/careers/position';
import '../../company-editorial.css';
import '../careers.css';

export const metadata = pageMetadata('/careers/position/', 'Apply for a position', 'View a position and apply to FutureStack LLP.', false);

export default function PositionPage() {
  return <section className="shell section-pad career-position">
    <Link className="back-link" href="/careers/#open-positions" prefetch={false}><ArrowLeft size={16} aria-hidden="true" /> Open positions</Link>
    <Suspense fallback={<p className="careers-status" role="status">Loading position…</p>}><CareerPosition /></Suspense>
    <noscript><p>Enable JavaScript to view the position and submit an application.</p></noscript>
  </section>;
}
