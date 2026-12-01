import type { Metadata } from 'next';
import Nav from '@/components/sections/Nav';
import { Footer } from '@/components/sections/Static';
import { site } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What 1202 Studio does with the data you send through the commission form.',
  alternates: { canonical: '/privacy/' },
};

const onVercel = process.env.NEXT_PUBLIC_DEPLOY_TARGET === 'vercel';

export default function Privacy() {
  return (
    <>
      <Nav home={false} />
      <main id="main" tabIndex={-1} className="band page" data-scene="day">
        <div className="wipe" />
        <div className="wrap prose">
          <p className="ep-card">PRIVACY · UPDATED {site.privacy.updated}</p>
          <h1 className="h1">
            Privacy<span className="dot" />
          </h1>
          <p className="lead">Short version: what you send me is used to reply to you, and nothing else.</p>

          <h2>The commission form</h2>
          <p>
            When you send a request, I receive the details you typed (services, budget, deadline, brief, name, email and the optional contact handle). I use
            them only to reply to you, quote the job and deliver it. I don&apos;t sell or share them, and I don&apos;t add you to a mailing list.
          </p>

          <h2>Reference files</h2>
          <p>
            {onVercel
              ? 'Files you attach are emailed to me (sent through Resend) so I can work from them. I delete them within 90 days of finishing your job.'
              : 'Files you attach are stored in Cloudflare R2 so I can work from them, and are deleted automatically after 90 days.'}{' '}
            Your photos are never used to train AI models.
          </p>

          <h2>Spam protection</h2>
          <p>The form uses a hidden honeypot field and, when enabled, Cloudflare Turnstile to block bots. Turnstile checks your browser without tracking cookies for advertising.</p>

          <h2>Analytics</h2>
          <p>
            {onVercel
              ? 'This site currently runs no analytics at all.'
              : 'This site uses Cloudflare Web Analytics, which is cookieless: it counts page views without identifying you or following you across sites.'}{' '}
            There are no ad trackers and no consent banner, because there is nothing to consent to.
          </p>

          <h2>Your data, your call</h2>
          <p>
            Want a copy of what I have, or want it deleted sooner? Email <a href={`mailto:${site.email}`}>{site.email}</a> and I&apos;ll handle it.
          </p>
        </div>
      </main>
      <Footer home={false} />
    </>
  );
}
