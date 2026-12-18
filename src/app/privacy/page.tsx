import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { LegalPage } from '@/components/legal-page';

export const metadata = pageMetadata('/privacy/', 'Privacy Policy', 'How FutureStack handles personal information submitted through its website and recruitment forms.', false);
export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy">
    <div className="contact-privacy">
      <h2>Contact forms</h2>
      <p>FutureStack uses the details you submit to respond to and manage your enquiry or demo request. Authorized staff can access the submission in the lead management system. A private Telegram alert includes the organization name, selected interest, request type, timestamp, status and reference.</p>
      <p>Cloudflare Turnstile checks submissions for automated traffic. See the <a href="https://www.cloudflare.com/turnstile-privacy-policy/">Cloudflare Turnstile Privacy Addendum</a>.</p>
    </div>
    <div className="contact-privacy recruitment-privacy" id="recruitment">
      <h2>Recruitment privacy</h2>
      <p>FutureStack LLP uses your contact details, work preferences, background, links and résumé to consider your application and manage the hiring process. Access is restricted to authorized staff. We use Cloudflare Turnstile to check submissions for automated traffic. The private recruitment alert contains an application reference, the role or application type, the submission time and a staff-only link.</p>
      <p>The application form shows the retention period before you submit. When the period ends, the application and résumé are deleted from the live recruitment system. Copies in backups follow the backup retention schedule.</p>
      <p>To ask about your application data or request a correction or deletion, <Link href="/contact/" prefetch={false}>contact FutureStack</Link> and include your application reference. Please keep your résumé free of government IDs, financial information and other details unrelated to the role.</p>
    </div>
  </LegalPage>;
}
