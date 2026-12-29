import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Hills } from '@/app/components/marketing/Shapes'
import { pageMeta } from '@/lib/seo'

const tones: Record<string, string> = { terms: 'mk-tone-lilac', privacy: 'mk-tone-mint', security: 'mk-tone-mint', docs: 'mk-tone-blue', help: 'mk-tone-peach' }

// Lightweight info pages linked from the header, footer and auth forms. Replace copy with real content.
const pages: Record<string, { title: string; intro: string; sections: { h: string; p: string }[] }> = {
  terms: { title: 'Terms & conditions', intro: 'These terms govern your use of Managely.', sections: [
    { h: 'Your account', p: 'You are responsible for activity in your workspace and for keeping credentials secure.' },
    { h: 'Your data', p: 'You own your data. You can export or delete it at any time from Settings → Data.' },
    { h: 'AI features', p: 'AI output may be inaccurate. Proposed actions always require a person to approve them.' },
  ] },
  privacy: { title: 'Privacy policy', intro: 'How we collect, use and protect information.', sections: [
    { h: 'What we collect', p: 'Account details, workspace content you upload, and usage needed to run the service.' },
    { h: 'How AI uses your data', p: 'Your content is used to answer your questions within your workspace. It is not used to train shared models.' },
    { h: 'Your rights', p: 'Access, export, correct or delete your data at any time.' },
  ] },
  security: { title: 'Security', intro: 'Security is built into how Managely stores and processes your work.', sections: [
    { h: 'Encryption', p: 'TLS 1.2+ in transit and AES-256 at rest.' },
    { h: 'Access control', p: 'Role-based permissions, 2FA, session management and audit events.' },
    { h: 'Client isolation', p: 'Client collaborators only see what you explicitly share.' },
  ] },
  docs: { title: 'Documentation', intro: 'Guides for getting the most out of Managely.', sections: [
    { h: 'Getting started', p: 'Create your organization, invite your team and add your first client.' },
    { h: 'Working with AI', p: 'Ask questions, review citations and approve proposed actions.' },
    { h: 'Automations', p: 'Build workflows from triggers, conditions, actions and AI steps.' },
  ] },
  help: { title: 'Help center', intro: 'Answers to common questions.', sections: [
    { h: 'Account & billing', p: 'Change plans, update payment methods and download invoices from Billing.' },
    { h: 'Contact support', p: 'Email support@managely.app — we usually reply within a few hours.' },
  ] },
}

export async function generateMetadata({ params }: PageProps<'/[slug]'>) {
  const { slug } = await params
  const page = pages[slug]
  if (!page) return { title: 'Not found' }
  return pageMeta({ title: page.title, description: page.intro, path: `/${slug}` })
}

const InfoPage = async ({ params }: PageProps<'/[slug]'>) => {
  const { slug } = await params
  const page = pages[slug]
  if (!page) notFound()
  const tone = tones[slug] ?? 'mk-tone-blue'
  return (
    <>
      <section className={`mk-hero pb-16 ${tone}`} aria-labelledby="info-title">
        <Hills className="mk-hills opacity-60" />
        <div className="mk-container relative max-w-4xl!">
          <p><span className="mk-eyebrow">{page.title.split(' ')[0]}</span></p>
          <h1 id="info-title" className="mk-h1 mt-6 max-w-[16ch] text-[clamp(2.5rem,1.6rem+3vw,4.25rem)]!">{page.title}</h1>
          <p className="mk-lead mt-5 max-w-2xl">{page.intro}</p>
        </div>
      </section>
      <section className={`pb-[clamp(72px,10vw,128px)] ${tone}`}>
        <div className="mk-container max-w-4xl!">
          <ol className="grid gap-4">
            {page.sections.map((s, i) => (
              <li key={s.h} className="mk-card grid gap-3 p-7 sm:grid-cols-[64px_1fr] sm:p-8">
                <span className="mk-mono pt-1.5 text-(--tone-ink)">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h2 className="mk-h3">{s.h}</h2>
                  <p className="mt-2 text-(--mk-text-2)">{s.p}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <Link href="/" className="mk-link">← Back to home</Link>
            <Link href="/signup" className="mk-btn mk-btn-ink">Start free trial</Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default InfoPage
