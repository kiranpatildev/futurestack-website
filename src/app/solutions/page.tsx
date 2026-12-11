import type { Metadata } from 'next';
import { Eyebrow, SolutionList } from '@/components/editorial';
import { ContactBand } from '@/components/site-footer';

export const metadata: Metadata = { title: 'Enterprise Solutions', description: 'FutureStack builds custom software, AI, data and analytics, and cloud integrations for enterprises.' };

export default function SolutionsPage() {
  return <>
    <section className="interior-hero enterprise solution-page"><div className="shell"><Eyebrow>Enterprise solutions</Eyebrow><h1>Built around<br /><em>the way you work.</em></h1><p>Custom software, applied AI, data and cloud integration for the work your organisation needs to do.</p><SolutionList /></div></section>
    <ContactBand />
  </>;
}
