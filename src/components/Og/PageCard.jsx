import { useEffect, useRef, useState } from 'react';
import {
  CONTACT,
  PLANS,
  PROCESS,
  PROJECT_TYPES,
  SECTIONS,
  SERVICES,
  VALUES,
} from '../../data/site';

function coord(value) {
  return value < 0 ? `−${Math.abs(value)}` : value === 0 ? '0' : `+${value}`;
}

function Arrow({ className = '' }) {
  return (
    <svg
      className={`arrow ${className}`}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 12 12 2M4 2h8v8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Chapter frame                                                             */
/* -------------------------------------------------------------------------- */

function PageView({ section, active, onNavigate, children }) {
  const index = SECTIONS.findIndex((item) => item.id === section.id);
  const prev = index > 0 ? SECTIONS[index - 1] : null;
  const next = index < SECTIONS.length - 1 ? SECTIONS[index + 1] : null;

  return (
    <section
      className={`page-view page-view--${section.id} is-active`}
      aria-labelledby={`title-${section.id}`}
    >
      <header className="page-head">
        <span className="page-head__id mono">
          <b>{section.index}</b>
          <i aria-hidden="true" />
          {section.label}
        </span>
        <span className="page-head__coord mono">
          X {coord(section.coord.x)} <em>·</em> Y {coord(section.coord.y)}
        </span>
      </header>

      <div className="page-content">{children}</div>

      <footer className="page-foot">
        <div className="page-dots" aria-hidden="true">
          {SECTIONS.map((item, i) => (
            <i key={item.id} className={i === index ? 'is-on' : ''} />
          ))}
        </div>
        <span className="page-foot__note mono">Scroll · rotate the O · explore</span>
        <div className="page-nav">
          <button
            type="button"
            className="page-nav__btn"
            disabled={!prev || !active}
            onClick={() => prev && onNavigate?.(index - 1)}
            aria-label={prev ? `Go to ${prev.label}` : 'First chapter'}
          >
            <span className="page-nav__arrow" aria-hidden="true">←</span>
            <span className="page-nav__label">{prev ? prev.label : 'Start'}</span>
          </button>
          <button
            type="button"
            className="page-nav__btn"
            disabled={!next || !active}
            onClick={() => next && onNavigate?.(index + 1)}
            aria-label={next ? `Go to ${next.label}` : 'Last chapter'}
          >
            <span className="page-nav__label">{next ? next.label : 'End'}</span>
            <span className="page-nav__arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </footer>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Home                                                                      */
/* -------------------------------------------------------------------------- */

function OrbitMap({ activeIndex = 0 }) {
  return (
    <div className="orbit" aria-hidden="true">
      <div className="orbit__glow" />
      <div className="orbit__ring orbit__ring--a" />
      <div className="orbit__ring orbit__ring--b" />
      <div className="orbit__ring orbit__ring--c" />
      <span className="orbit__core">OG</span>
      {SECTIONS.map((section, i) => {
        const rad = (section.angle * Math.PI) / 180;
        return (
          <span
            key={section.id}
            className={`orbit__dot ${i === activeIndex ? 'is-on' : ''}`}
            style={{
              left: `${50 + Math.cos(rad) * 38}%`,
              top: `${50 - Math.sin(rad) * 38}%`,
            }}
          >
            <b>{section.index}</b>
          </span>
        );
      })}
      <span className="orbit__label mono">SF / 01</span>
    </div>
  );
}

function HomeView({ onNavigate }) {
  return (
    <div className="page-body home-body">
      <div className="home-copy">
        <p className="eyebrow">Digital product studio · Karachi → worldwide</p>
        <h2 id="title-home" className="display">
          We build products that <em>earn their place.</em>
        </h2>
        <p className="lede">
          Opus Geeks is a full-stack studio for founders and teams who care how
          things feel. Strategy, interface and engineering live under one roof —
          from first sketch to shipped release.
        </p>
        <div className="actions">
          <button type="button" className="btn btn--primary" onClick={() => onNavigate(3)}>
            Start a project <Arrow />
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => onNavigate(1)}>
            How we work
          </button>
        </div>
      </div>

      <div className="home-visual">
        <OrbitMap activeIndex={0} />
      </div>

      <div className="home-services">
        {SERVICES.map((service, i) => (
          <div className="service" key={service.name}>
            <span className="service__num mono">{String(i + 1).padStart(2, '0')}</span>
            <span className="service__name">{service.name}</span>
            <span className="service__detail">{service.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  About                                                                     */
/* -------------------------------------------------------------------------- */

function AboutView() {
  return (
    <div className="page-body about-body">
      <div className="about-copy">
        <p className="eyebrow">About / the studio</p>
        <h2 id="title-about" className="display">
          Small team.<br />
          <em>Wide lens.</em>
        </h2>
        <p className="lede">
          We are a collective of designers and engineers with years across web,
          mobile, AI and brand. We stay small on purpose: the people you meet are
          the people who build.
        </p>
        <p className="body-copy">
          Based in Karachi and working worldwide, we help startups and enterprises
          turn ambitious ideas into software people actually use.
        </p>

        <ul className="values">
          {VALUES.map((value) => (
            <li key={value.title}>
              <span className="value__mark" aria-hidden="true" />
              <b>{value.title}</b>
              <small>{value.detail}</small>
            </li>
          ))}
        </ul>
      </div>

      <aside className="about-side">
        <div className="stats">
          <div>
            <b>10+</b>
            <span>industries</span>
          </div>
          <div>
            <b>04</b>
            <span>disciplines</span>
          </div>
          <div>
            <b>01</b>
            <span>team</span>
          </div>
        </div>

        <div className="process">
          <p className="mono process__title">How we work</p>
          <ol>
            {PROCESS.map((item) => (
              <li key={item.step}>
                <span className="process__step mono">{item.step}</span>
                <span className="process__line" aria-hidden="true" />
                <span>
                  <b>{item.title}</b>
                  <small>{item.detail}</small>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pricing                                                                   */
/* -------------------------------------------------------------------------- */

function PricingView({ onContactIntent }) {
  return (
    <div className="page-body pricing-body">
      <div className="pricing-intro">
        <p className="eyebrow">Pricing / engagements</p>
        <h2 id="title-pricing" className="display">
          Pick a lane. <em>We&apos;ll scope the rest.</em>
        </h2>
        <p className="lede">
          Every project is different. These are the three ways teams usually work
          with us — indicative ranges, final quote after a 30-minute consult.
        </p>
      </div>

      <div className="plans">
        {PLANS.map((plan) => (
          <article className={`plan ${plan.featured ? 'plan--featured' : ''}`} key={plan.id}>
            <div className="plan__top">
              <span className="plan__name">{plan.name}</span>
              <span className="plan__duration mono">{plan.duration}</span>
            </div>
            <p className="plan__price">{plan.price}</p>
            <p className="plan__summary">{plan.summary}</p>
            <ul className="plan__points">
              {plan.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <button
              type="button"
              className="plan__cta"
              onClick={() => onContactIntent(plan.intent)}
            >
              {plan.action}
              <Arrow />
            </button>
          </article>
        ))}
      </div>

      <p className="fineprint mono">
        Indicative investment in USD · scope, timeline and payment plan agreed in
        writing before kickoff
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Contact                                                                   */
/* -------------------------------------------------------------------------- */

function ContactForm({ intent }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    type: PROJECT_TYPES[0],
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    if (intent && PROJECT_TYPES.includes(intent)) {
      setForm((current) => ({ ...current, type: intent }));
    }
  }, [intent]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const submit = (event) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    timer.current = window.setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 550);
  };

  const reset = () => {
    setSent(false);
    setForm({ name: '', email: '', type: PROJECT_TYPES[0], message: '' });
  };

  if (sent) {
    return (
      <div className="form-success" role="status" aria-live="polite">
        <span className="form-success__mark" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <path d="M4 13.5 10 19 22 7" stroke="currentColor" strokeWidth="2" />
          </svg>
        </span>
        <h3>Note received.</h3>
        <p>
          Thanks — we&apos;ll reply within one business day. In a hurry? Write
          directly to <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
        </p>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          Send another note
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="field-row">
        <label className="field">
          <span className="field__label mono">Name</span>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={update('name')}
            placeholder="Ada Lovelace"
            autoComplete="name"
            required
          />
        </label>
        <label className="field">
          <span className="field__label mono">Email</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={update('email')}
            placeholder="ada@company.com"
            autoComplete="email"
            required
          />
        </label>
      </div>

      <label className="field">
        <span className="field__label mono">What do you need?</span>
        <select name="type" value={form.type} onChange={update('type')}>
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field__label mono">A little about the project</span>
        <textarea
          name="message"
          value={form.message}
          onChange={update('message')}
          placeholder="What are you building, and what does success look like?"
          rows={2}
          required
          minLength={10}
        />
      </label>

      <div className="form-foot">
        <button type="submit" className="btn btn--primary" disabled={sending}>
          {sending ? 'Sending…' : 'Send the note'} <Arrow />
        </button>
        <span className="form-note mono">We reply within one business day</span>
      </div>
    </form>
  );
}

function ContactView({ intent }) {
  return (
    <div className="page-body contact-body">
      <div className="contact-copy">
        <p className="eyebrow">Contact / say hello</p>
        <h2 id="title-contact" className="display">
          Tell us what you&apos;re <em>building.</em>
        </h2>
        <p className="lede">
          A short note is enough. We&apos;ll reply with questions, a rough path,
          and the next step.
        </p>

        <ul className="contact-list">
          <li>
            <span className="mono">Email</span>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </li>
          <li>
            <span className="mono">Phone</span>
            <a href={`tel:${CONTACT.phoneHref}`}>{CONTACT.phone}</a>
          </li>
          <li>
            <span className="mono">Studio</span>
            <span>{CONTACT.address}</span>
          </li>
        </ul>

        <div className="socials">
          {CONTACT.socials.map((social) => (
            <a key={social.label} href={social.href} target="_blank" rel="noreferrer">
              {social.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>

      <div className="contact-form-wrap">
        <ContactForm intent={intent} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3D-mounted card (lives physically on the O boundary via CSS3DObject)       */
/* -------------------------------------------------------------------------- */

export function MountedPageCard({
  section,
  index,
  mode,
  active,
  intent,
  onNavigate,
  onContactIntent,
}) {
  const isOverview = mode === 'overview';
  const isInteractive = mode === 'page' && active;

  const handleCaptureClick = (e) => {
    if (!isInteractive) {
      e.stopPropagation();
      e.preventDefault();
      onNavigate(index);
    }
  };

  return (
    <div
      className={`page-card page-card--3d is-open ${
        isOverview ? 'is-overview' : active ? 'is-focused' : 'is-dormant'
      }`}
      onClickCapture={handleCaptureClick}
      role={isInteractive ? undefined : 'button'}
      tabIndex={isInteractive ? undefined : 0}
      aria-label={isInteractive ? undefined : `Zoom into ${section.label}`}
      onKeyDown={
        isInteractive
          ? undefined
          : (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigate(index);
              }
            }
      }
    >
      <span className="page-card__rail page-card__rail--left" aria-hidden="true" />
      <span className="page-card__rail page-card__rail--right" aria-hidden="true" />
      <span className="page-card__corner page-card__corner--tl" aria-hidden="true" />
      <span className="page-card__corner page-card__corner--tr" aria-hidden="true" />
      <span className="page-card__corner page-card__corner--bl" aria-hidden="true" />
      <span className="page-card__corner page-card__corner--br" aria-hidden="true" />

      <PageView section={section} active={isInteractive} onNavigate={onNavigate}>
        {section.id === 'home' && <HomeView onNavigate={onNavigate} />}
        {section.id === 'about' && <AboutView />}
        {section.id === 'pricing' && <PricingView onContactIntent={onContactIntent} />}
        {section.id === 'contact' && <ContactView intent={intent} />}
      </PageView>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2D Fallback Card (only rendered if WebGL is unavailable)                  */
/* -------------------------------------------------------------------------- */

export default function PageCard({ mode, active, intent, onNavigate, onContactIntent }) {
  return (
    <div
      className={`page-card page-card--fallback ${mode === 'page' ? 'is-open' : ''}`}
      aria-hidden={mode !== 'page'}
      inert={mode !== 'page'}
    >
      <span className="page-card__rail page-card__rail--left" aria-hidden="true" />
      <span className="page-card__rail page-card__rail--right" aria-hidden="true" />
      <span className="page-card__corner page-card__corner--tl" aria-hidden="true" />
      <span className="page-card__corner page-card__corner--tr" aria-hidden="true" />
      <span className="page-card__corner page-card__corner--bl" aria-hidden="true" />
      <span className="page-card__corner page-card__corner--br" aria-hidden="true" />

      {SECTIONS.map((section, index) => (
        <div
          key={section.id}
          className={`fallback-pane ${active === index ? 'is-active' : ''}`}
          aria-hidden={active !== index}
          inert={active !== index}
        >
          <PageView section={section} active={active === index} onNavigate={onNavigate}>
            {section.id === 'home' && <HomeView onNavigate={onNavigate} />}
            {section.id === 'about' && <AboutView />}
            {section.id === 'pricing' && <PricingView onContactIntent={onContactIntent} />}
            {section.id === 'contact' && <ContactView intent={intent} />}
          </PageView>
        </div>
      ))}
    </div>
  );
}
