import { useEffect, useRef } from 'react';
import { CONTACT, SECTIONS } from '../../data/site';

function coord(value) {
  return value < 0 ? `−${Math.abs(value)}` : value === 0 ? '0' : `+${value}`;
}

/**
 * The persistent side tab + the navigation panel it opens.
 * Keeps focus inside while open, returns it to the tab on close.
 */
export default function SideMenu({
  open,
  active,
  onOpen,
  onClose,
  onSelect,
  onOverview,
  onContact,
}) {
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    document.body.classList.toggle('is-menu-open', open);

    if (open) {
      wasOpen.current = true;
      const t = window.setTimeout(() => closeRef.current?.focus(), 260);
      return () => window.clearTimeout(t);
    }

    if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef.current?.focus({ preventScroll: true });
    }
    return undefined;
  }, [open]);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;

    const focusable = Array.from(
      panelRef.current.querySelectorAll(
        'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const choose = (index) => {
    onSelect(index);
    onClose();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`menu-tab ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="site-menu"
        onClick={onOpen}
        tabIndex={open ? -1 : 0}
      >
        <span className="menu-tab__glyph" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="menu-tab__label">Menu</span>
      </button>

      <div
        className={`menu-scrim ${open ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="site-menu"
        ref={panelRef}
        className={`menu-panel ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={handleKeyDown}
      >
        <div className="menu-panel__top">
          <div>
            <p className="mono menu-kicker">Index / 04 chapters</p>
            <p className="menu-title">One surface.<br />Four rooms.</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="menu-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <nav className="menu-nav" aria-label="Chapters">
          {SECTIONS.map((section, index) => (
            <button
              key={section.id}
              type="button"
              className={`menu-link ${active === index ? 'is-active' : ''}`}
              onClick={() => choose(index)}
              aria-current={active === index ? 'page' : undefined}
            >
              <span className="menu-link__num">{section.index}</span>
              <span className="menu-link__name">{section.label}</span>
              <span className="menu-link__coord">
                {coord(section.coord.x)} / {coord(section.coord.y)}
              </span>
              <span className="menu-link__arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </nav>

        <div className="menu-map" aria-hidden="true">
          <div className="menu-map__ring">
            <span className="menu-map__center">OG</span>
            {SECTIONS.map((section, index) => {
              const rad = (section.angle * Math.PI) / 180;
              const left = 50 + Math.cos(rad) * 38;
              const top = 50 - Math.sin(rad) * 38;
              return (
                <i
                  key={section.id}
                  className={active === index ? 'is-active' : ''}
                  style={{ left: `${left}%`, top: `${top}%` }}
                />
              );
            })}
          </div>
          <p className="mono">Surface 01 · clockwise</p>
        </div>

        <div className="menu-foot">
          <button type="button" className="menu-overview" onClick={() => { onOverview(); onClose(); }}>
            <span aria-hidden="true">←</span> View the OG mark
          </button>
          <button type="button" className="menu-contact" onClick={() => { onContact(); onClose(); }}>
            Start a project <span aria-hidden="true">↗</span>
          </button>
          <div className="menu-contact-lines">
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a href={`tel:${CONTACT.phoneHref}`}>{CONTACT.phone}</a>
          </div>
          <div className="menu-socials">
            {CONTACT.socials.map((social) => (
              <a key={social.label} href={social.href} target="_blank" rel="noreferrer">
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
