// Server-rendered sections: no client JS of their own. Their scroll motion (wipes, reveals, heading drops,
// stat scrambles) is attached by <PageMotion /> through data attributes.
import { bundledContent, type Content } from '@/lib/content';
import Link from 'next/link';
import Picture from '@/components/Picture';
import Icon from '@/components/ui/Icon';

type Style = React.CSSProperties & Record<`--${string}`, string>;

export function Process({ content: { site } = bundledContent }: { content?: Content }) {
  return (
    <section id="process" className="band sec" data-scene="night" aria-labelledby="procTitle" style={{ paddingTop: 0, '--prev-bg': 'var(--void)' } as Style}>
      <div className="wipe" />
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="ep-card">
              EPISODE LIST{' '}
              <span className="jp" aria-hidden="true">
                プロセス
              </span>
            </p>
            <h2 className="h1" id="procTitle">
              <span data-split>{site.process.title}</span>
              <span className="dot" />
            </h2>
          </div>
          <div className="rule" />
        </div>
        <ol className="eps">
          {site.process.steps.map((s, i) => (
            <li className="ep" key={s.title}>
              <div className="shot" aria-hidden="true">
                <b>0{i + 1}</b>
                <span>{s.clock}</span>
              </div>
              <div className="tx">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <p className="sr">Around {s.clock.toLowerCase()}.</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function About({ content: { site } = bundledContent }: { content?: Content }) {
  const a = site.about;
  return (
    <section id="about" className="band sec" data-scene="day" data-wipe="slash" aria-labelledby="aboutTitle" style={{ '--prev-bg': 'var(--void)' } as Style}>
      <div className="wipe" />
      <div className="wrap wipe-content">
        <div className="about-grid">
          <div className="about-art">
            <Picture src="mascot/son-wave" alt="Son waving hello, with his Helper-bot" sizes="(max-width: 900px) 320px, 460px" />
          </div>
          <div>
            <p className="ep-card">
              PROFILE{' '}
              <span className="jp" aria-hidden="true">
                プロフィール
              </span>
            </p>
            <h2 className="h1" id="aboutTitle">
              <span data-split>{a.title}</span>
              <span className="dot" />
            </h2>
            <p className="about-story">{a.story}</p>
            <ul className="tools" aria-label="Tools I use">
              {a.tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {!a.statsPlaceholder && (
            <dl className="about-stats">
              {a.stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd data-scramble={s.value}>
                    {s.value}
                    {s.suffix}
                  </dd>
                </div>
              ))}
            </dl>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Faq({ content: { site, faq } = bundledContent }: { content?: Content }) {
  return (
    <section id="faq" className="band sec" data-scene="day" aria-labelledby="faqTitle" style={{ paddingTop: 0, '--prev-bg': 'var(--paper)' } as Style}>
      <div className="wipe" />
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="ep-card">
              EP.03{' '}
              <span className="jp" aria-hidden="true">
                しつもん
              </span>
            </p>
            <h2 className="h1" id="faqTitle">
              <span data-split>{site.faq.title}</span>
              <span className="dot" />
            </h2>
          </div>
          <div className="rule" />
          <span className="note">{site.faq.note}</span>
        </div>
        <div className="faq-grid">
          <div className="faq">
            {faq.items.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <aside className="faq-ask" aria-labelledby="faqAsk">
            <Picture src="mascot/bot-working" alt="" sizes="140px" />
            <h3 id="faqAsk">Still unsure?</h3>
            <p>Ask me anything before you order. I reply within 24 hours, usually faster.</p>
            <a className="btn" href={`mailto:${site.email}`}>
              Email me
              <Icon name="arrow" />
            </a>
            <a className="faq-alt" href="#commission">
              or start a commission
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}

export function Footer({ home = true, content: { site } = bundledContent }: { home?: boolean; content?: Content }) {
  return (
    <footer className="band" data-scene="night" style={{ '--prev-bg': 'var(--void)' } as Style}>
      <div className="wipe" />
      <div className="wrap foot">
        <div>
          <p className="big">
            1202
            <span className="dot" />
            <br />
            Studio
          </p>
        </div>
        <ul aria-label="Social">
          {site.socials
            .filter((s) => s.href && s.href !== '#')
            .map((s) => (
              <li key={s.label}>
                <a href={s.href} rel="me noopener">
                  {s.label}
                  <Icon name="arrow-up-right" />
                </a>
              </li>
            ))}
          <li>
            <a href={`mailto:${site.email}`}>
              {site.email}
              <Icon name="arrow-up-right" />
            </a>
          </li>
        </ul>
        <div>
          <small>{site.footer.built}</small>
          <br />
          <small>
            <Link href="/privacy/">Privacy</Link>
            {home ? null : (
              <>
                {' · '}
                <Link href="/">Home</Link>
              </>
            )}
          </small>
          <br />
          <small>© 2026 1202 STUDIO</small>
        </div>
      </div>
    </footer>
  );
}
