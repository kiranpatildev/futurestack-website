import { pageMetadata } from '@/lib/seo';
import { LegalPage } from '@/components/legal-page';

export const metadata = pageMetadata('/terms/', 'Terms of Use', 'Terms governing use of the FutureStack website.', false);
export default function TermsPage() { return <LegalPage title="Terms of Use" />; }
