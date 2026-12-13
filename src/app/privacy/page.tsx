import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';

export const metadata: Metadata = { title: 'Privacy Policy', robots: { index: false, follow: true } };
export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy">
    <div className="contact-privacy">
      <h2>Contact forms</h2>
      <p>FutureStack uses the details you submit to respond to and manage your enquiry or demo request. Authorized staff can access the submission in the lead management system. A private Telegram alert includes the organization name, selected interest, request type, timestamp, status and reference.</p>
      <p>Cloudflare Turnstile checks submissions for automated traffic. See the <a href="https://www.cloudflare.com/turnstile-privacy-policy/">Cloudflare Turnstile Privacy Addendum</a>.</p>
    </div>
  </LegalPage>;
}
