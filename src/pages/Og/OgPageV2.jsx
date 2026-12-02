import { useCallback, useEffect, useRef, useState } from 'react';
import OgCanvas3D from '../../components/Og/OgCanvas3D';
import { SECTIONS } from '../../data/site';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';
import './OgPageV2.css';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function readRoute() {
  if (typeof window === 'undefined') return -1;
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return SECTIONS.findIndex((s) => s.id === raw);
}

function writeRoute(id) {
  try {
    const base = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', id ? `${base}#${id}` : base);
  } catch { /* ignore */ }
}

export default function OgPageV2() {
  const initialIndex = readRoute();
  const initialMode = initialIndex >= 0 ? 'page' : 'overview';
  const initialIdx = initialIndex >= 0 ? initialIndex : 0;

  const [mode, setMode] = useState(initialMode);
  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const [menuOpen, setMenuOpen] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [booted, setBooted] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const reduced = usePrefersReducedMotion();

  const view = useRef({ mode: initialMode, activeIndex: initialIdx, onSelect: () => {} });
  const cameraRef = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  const touch = useRef(null);

  // Sync refs
  useEffect(() => { view.current.mode = mode; }, [mode]);
  useEffect(() => { view.current.activeIndex = activeIndex; }, [activeIndex]);
  useEffect(() => {
    view.current.onSelect = (idx) => {
      const next = clamp(idx, 0, 3);
      view.current.mode = 'page';
      view.current.activeIndex = next;
      setMode('page');
      setActiveIndex(next);
      setMenuOpen(false);
      writeRoute(SECTIONS[next].id);
    };
  }, []);

  // Title + deep link
  useEffect(() => {
    document.title = mode === 'page'
      ? `${SECTIONS[activeIndex].label} — Opus Geeks`
      : 'Opus Geeks — Digital Product Studio';
  }, [mode, activeIndex]);

  // Boot sequence
  useEffect(() => {
    if (!webglReady) return;
    const t = setTimeout(() => setBooted(true), reduced ? 60 : 420);
    return () => clearTimeout(t);
  }, [webglReady, reduced]);

  const handleReady = useCallback(() => setWebglReady(true), []);
  const handleError = useCallback(() => { setWebgl(false); setWebglReady(true); }, []);

  // Pointer
  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Wheel → rotate ring
  useEffect(() => {
    const onWheel = (e) => {
      if (menuOpen) return;
      const target = e.target;
      if (target instanceof Element && target.closest('form, input, textarea, select, .menu-panel-v2')) return;
      if (e.ctrlKey) return;
      e.preventDefault();
      if (Math.abs(e.deltaY) < 2) return;

      if (view.current.mode === 'overview') {
        if (e.deltaY > 0) view.current.onSelect(0);
        return;
      }

      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = clamp(e.deltaY * unit, -300, 300);
      const step = delta / 350; // ~1 section per 350px scroll
      const current = view.current.activeIndex + (view.current.activeIndex - Math.round(view.current.activeIndex)); // fractional
      view.current.onSelect(Math.round(clamp(current - step, 0, 3)));
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  // Keyboard
  useEffect(() => {
    const onKey = (e) => {
      const inField = e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]');
      if (e.key === 'Escape') {
        if (menuOpen) { e.preventDefault(); setMenuOpen(false); }
        else if (!inField && mode === 'page') { e.preventDefault(); goHome(); }
        return;
      }
      if (inField || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'ArrowRight') { e.preventDefault(); view.current.onSelect(clamp(activeIndex + 1, 0, 3)); }
      else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'ArrowLeft') { e.preventDefault(); view.current.onSelect(clamp(activeIndex - 1, 0, 3)); }
      else if (e.key === 'Home') { e.preventDefault(); goHome(); }
      else if (e.key === 'End') { e.preventDefault(); view.current.onSelect(3); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, activeIndex, menuOpen]);

  const goHome = useCallback(() => {
    view.current.mode = 'overview';
    view.current.activeIndex = 0;
    setMode('overview');
    setActiveIndex(0);
    setMenuOpen(false);
    writeRoute(null);
  }, []);

  // Touch swipe
  const onPointerDown = (e) => {
    if (e.pointerType !== 'touch') return;
    const t = e.target;
    if (t instanceof Element && t.closest('button, a, input, textarea, select, label, .menu-panel-v2')) return;
    touch.current = { y: e.clientY };
  };
  const onPointerMove = (e) => {
    if (e.pointerType !== 'touch' || !touch.current) return;
    const dy = touch.current.y - e.clientY;
    if (Math.abs(dy) < 48) return;
    touch.current = { y: e.clientY };
    if (view.current.mode === 'overview') { if (dy > 0) view.current.onSelect(0); return; }
    view.current.onSelect(clamp(activeIndex + (dy > 0 ? 1 : -1), 0, 3));
  };
  const endTouch = () => { touch.current = null; };

  return (
    <div
      className={`og-app-v2 is-${mode} ${booted ? 'is-booted' : ''} ${webgl ? '' : 'is-fallback'}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endTouch}
      onPointerCancel={endTouch}
      onPointerLeave={endTouch}
    >
      <div className="loader-v2" aria-hidden="true">
        <div className="loader-v2__mark">
          <span className="loader-v2__o" />
          <span className="loader-v2__g">G</span>
        </div>
        <div className="loader-v2__line"><i /></div>
        <p>Opus Geeks / surface 01</p>
      </div>

      {webgl ? (
        <OgCanvas3D
          view={view}
          cameraRef={cameraRef}
          pointer={pointer}
          reduced={reduced}
          onReady={handleReady}
          onError={handleError}
        />
      ) : (
        <div className="og-fallback" style={{position:'fixed',inset:0,zIndex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:'clamp(20px,4vw,54px)',opacity:0.85}}>
          <span style={{width:'min(36vw,320px)',aspectRatio:'1',border:'clamp(18px,3.6vw,40px) solid #623595',borderRadius:'50%',boxShadow:'0 0 90px rgba(98,83,149,0.45), inset 0 0 50px rgba(0,0,0,0.55)'}} />
          <span style={{fontSize:'clamp(110px,20vw,260px)',fontWeight:700,lineHeight:1,color:'#009ee1',textShadow:'0 0 60px rgba(98,83,149,0.35)'}}>G</span>
        </div>
      )}

      <div className="hud-v2" aria-hidden="true">
        <div className="hud-left">
          <p className="hud-label">{mode === 'page' ? 'Surface position' : 'Opus Geeks / mark'}</p>
          <p className="hud-coord">
            {mode === 'page' ? (
              <>
                X {SECTIONS[activeIndex].coord.x} <em>·</em> Y {SECTIONS[activeIndex].coord.y}
              </>
            ) : (
              'OG <span style="color:#ad86ff">©</span> 2026'
            )}
          </p>
        </div>
        <div className="hud-center">
          <span className="scroll-cue-v2" />
          <span className="hud-hint">
            {mode === 'page' ? 'Scroll to rotate the O' : 'Scroll to enter the O'}
          </span>
        </div>
        <div className="hud-right">
          <div className="hud-compass-v2" aria-hidden="true">
            {SECTIONS.map((s, i) => {
              const rad = (s.angle * Math.PI) / 180;
              return (
                <span
                  key={s.id}
                  className={`hud-compass-dot ${i === activeIndex ? 'is-active' : ''}`}
                  style={{ left: `${50 + Math.cos(rad) * 32}%`, top: `${50 - Math.sin(rad) * 32}%` }}
                />
              );
            })}
          </div>
          <span className="hud-count-v2">
            {mode === 'page' ? `${SECTIONS[activeIndex].index} / 04` : '04 chapters'}
          </span>
          {mode === 'page' && (
            <button type="button" className="hud-mark-btn" onClick={goHome}>
              Mark <span aria-hidden="true">↗</span>
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        className="menu-tab-v2"
        onClick={() => setMenuOpen(true)}
        aria-expanded={menuOpen}
        aria-haspopup="dialog"
        aria-controls="site-menu-v2"
      >
        <span className="menu-glyph" aria-hidden="true">
          <span /><span /><span />
        </span>
        <span className="menu-label">Menu</span>
      </button>

      <div className={`menu-scrim-v2 ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen(false)} aria-hidden="true" />

      <aside
        id="site-menu-v2"
        className={`menu-panel-v2 ${menuOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="menu-panel-v2__top">
          <div>
            <p className="menu-kicker-v2">Index / 04 chapters</p>
            <p className="menu-title-v2">One surface.<br />Four rooms.</p>
          </div>
          <button type="button" className="menu-close-v2" onClick={() => setMenuOpen(false)} aria-label="Close">×</button>
        </div>
        <nav className="menu-nav-v2" aria-label="Chapters">
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`menu-link-v2 ${activeIndex === i ? 'is-active' : ''}`}
              onClick={() => { view.current.onSelect(i); setMenuOpen(false); }}
              aria-current={activeIndex === i ? 'page' : undefined}
            >
              <span className="menu-link-v2__num">{s.index}</span>
              <span className="menu-link-v2__name">{s.label}</span>
              <span className="menu-link-v2__coord">
                {s.coord.x < 0 ? '−' : '+'}{Math.abs(s.coord.x)} / {s.coord.y < 0 ? '−' : '+'}{Math.abs(s.coord.y)}
              </span>
              <span className="menu-link-v2__arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </nav>
        <div className="menu-map-v2" aria-hidden="true">
          <div className="menu-map-v2__ring">
            <span className="menu-map-v2__center">OG</span>
            {SECTIONS.map((s, i) => {
              const rad = (s.angle * Math.PI) / 180;
              return (
                <i
                  key={s.id}
                  className={activeIndex === i ? 'is-active' : ''}
                  style={{ left: `${50 + Math.cos(rad) * 38}%`, top: `${50 - Math.sin(rad) * 38}%` }}
                />
              );
            })}
          </div>
          <p className="menu-map-v2__note" style={{fontFamily:'IBM Plex Mono',fontSize:'7px',letterSpacing:'0.12em',textTransform:'uppercase',color:'rgba(173,134,255,0.5)'}}>
            Surface 01 · clockwise
          </p>
        </div>
        <div className="menu-foot-v2">
          <button type="button" className="menu-overview-v2" onClick={() => { goHome(); setMenuOpen(false); }}>
            ← View the OG mark
          </button>
          <button type="button" className="menu-contact-btn-v2" onClick={() => { view.current.onSelect(3); setMenuOpen(false); }}>
            Start a project <span aria-hidden="true">↗</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
