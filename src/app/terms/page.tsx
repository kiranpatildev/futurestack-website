import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';

export const metadata: Metadata = { title: 'Terms of Use', robots: { index: false, follow: true } };
export default function TermsPage() { return <LegalPage title="Terms of Use" />; }
