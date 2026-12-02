import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import OgCanvas from '../../components/Og/OgCanvas';
import ChapterChips from '../../components/Og/ChapterChips';
import PageCard, { MountedPageCard } from '../../components/Og/PageCard';
import SideMenu from '../../components/Og/SideMenu';
import TopBar from '../../components/Og/TopBar';
import Hud from '../../components/Og/Hud';
import { SECTIONS } from '../../data/site';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';
import './OgPage.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function readRoute() {
  if (typeof window === 'undefined') return -1;
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return SECTIONS.findIndex((section) => section.id === raw);
}

function writeRoute(id) {
  const base = `${window.location.pathname}${window.location.search}`;
  const url = id ? `${base}#${id}` : base;
  try {
    window.history.replaceState(null, '', url);
  } catch {
    /* file:// preview or locked iframe */
  }
}

/**
 * OG experience controller.
 *
 * All four chapters sit physically on the thick front boundary of the 3D O.
 * Clicking the O zooms in onto the boundary; scrolling rotates the O itself so
 * each page swings around the ring to meet the viewer.
 */
export default function OgPage() {
  const initialIndex = readRoute();
  const initialState =
    initialIndex >= 0
      ? { mode: 'page', index: initialIndex }
      : { mode: 'overview', index: 0 };

  const [mode, setMode] = useState(initialState.mode);
  const [active, setActive] = useState(initialState.index);
  const [menuOpen, setMenuOpen] = useState(false);
  const [intent, setIntent] = useState('');
  const [webgl, setWebgl] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [booted, setBooted] = useState(false);
  const reduced = usePrefersReducedMotion();

  const cardHosts = useMemo(
    () => SECTIONS.map(() => document.createElement('div')),
    []
  );

  const view = useRef({ mode: initialState.mode, dial: initialState.index });
  const modeRef = useRef(initialState.mode);
  const activeRef = useRef(initialState.index);
  const menuOpenRef = useRef(false);
  const cameraRef = useRef(null);
  const markRef = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  const touch = useRef(null);
  const wheelLockUntilRef = useRef(0);
  const snapTimerRef = useRef(null);
  const gestureStartRef = useRef(initialState.index);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => () => window.clearTimeout(snapTimerRef.current), []);

  /* ---- document title / deep link -------------------------------------- */
  useEffect(() => {
    document.title =
      mode === 'page'
        ? `${SECTIONS[active].label} — Opus Geeks`
        : 'Opus Geeks — Digital Product Studio';
  }, [mode, active]);

  /* ---- boot ------------------------------------------------------------ */
  const handleSceneReady = useCallback(() => setSceneReady(true), []);

  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!sceneReady) return undefined;
    const t = window.setTimeout(() => setBooted(true), reduced ? 40 : 380);
    return () => window.clearTimeout(t);
  }, [sceneReady, reduced]);

  const handleWebglError = useCallback(() => {
    setWebgl(false);
    setSceneReady(true);
  }, []);

  /* ---- navigation ------------------------------------------------------- */
  const applyDial = useCallback((next) => {
    const dial = clamp(next, 0, SECTIONS.length - 1);
    view.current.dial = dial;
    const index = clamp(Math.round(dial), 0, SECTIONS.length - 1);
    if (index !== activeRef.current) {
      activeRef.current = index;
      setActive(index);
      writeRoute(SECTIONS[index].id);
    }
  }, []);

  const goTo = useCallback((index) => {
    window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = null;
    const next = clamp(index, 0, SECTIONS.length - 1);
    view.current.mode = 'page';
    view.current.dial = next;
    modeRef.current = 'page';
    activeRef.current = next;
    gestureStartRef.current = next;
    setMode('page');
    setActive(next);
    setMenuOpen(false);
    writeRoute(SECTIONS[next].id);
  }, []);

  const toOverview = useCallback(() => {
    window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = null;
    view.current.mode = 'overview';
    view.current.dial = 0;
    modeRef.current = 'overview';
    activeRef.current = 0;
    gestureStartRef.current = 0;
    setMode('overview');
    setActive(0);
    setMenuOpen(false);
    writeRoute(null);
  }, []);

  const step = useCallback(
    (direction) => {
      if (modeRef.current !== 'page') {
        goTo(0);
        return;
      }
      goTo(clamp(Math.round(view.current.dial) + direction, 0, SECTIONS.length - 1));
    },
    [goTo]
  );

  const goToContact = useCallback(() => {
    setIntent('');
    goTo(3);
  }, [goTo]);

  const openPlanContact = useCallback(
    (planIntent) => {
      setIntent(planIntent);
      goTo(3);
    },
    [goTo]
  );

  /* ---- pointer parallax ------------------------------------------------- */
  useEffect(() => {
    const onMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  /* ---- wheel → zoom into O / rotate the O ------------------------------- */
  useEffect(() => {
    const onWheel = (event) => {
      if (menuOpenRef.current) return;
      const target = event.target;
      if (target instanceof Element) {
        if (target.closest('form, input, textarea, select, .menu-panel')) return;
      }
      if (event.ctrlKey) return;

      event.preventDefault();
      if (Math.abs(event.deltaY) < 2) return;

      const now = performance.now();
      if (now < wheelLockUntilRef.current) return;

      if (view.current.mode === 'overview') {
        if (event.deltaY > 10) {
          wheelLockUntilRef.current = now + 550;
          goTo(0);
        }
        return;
      }

      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const delta = clamp(event.deltaY * unit, -280, 280);

      if (snapTimerRef.current === null) {
        gestureStartRef.current = Math.round(view.current.dial);
      }

      const rawNext = view.current.dial + delta / 280;
      if (rawNext <= -0.18 && gestureStartRef.current === 0) {
        wheelLockUntilRef.current = now + 550;
        toOverview();
        return;
      }

      applyDial(rawNext);

      window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(() => {
        snapTimerRef.current = null;
        const current = view.current.dial;
        const start = gestureStartRef.current;
        const diff = current - start;
        let snapped = Math.round(current);
        if (Math.abs(diff) > 0.12 && Math.abs(diff) < 0.5) {
          snapped = clamp(start + Math.sign(diff), 0, SECTIONS.length - 1);
        }
        gestureStartRef.current = snapped;
        applyDial(snapped);
      }, 190);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [applyDial, goTo, toOverview]);

  /* ---- keyboard --------------------------------------------------------- */
  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      const inField =
        target instanceof Element &&
        target.closest('input, textarea, select, [contenteditable="true"]');

      if (event.key === 'Escape') {
        if (menuOpenRef.current) {
          event.preventDefault();
          setMenuOpen(false);
        } else if (!inField && modeRef.current === 'page') {
          event.preventDefault();
          toOverview();
        }
        return;
      }

      if (inField || event.metaKey || event.ctrlKey || event.altKey) return;

      if (
        event.key === 'ArrowDown' ||
        event.key === 'PageDown' ||
        event.key === 'ArrowRight'
      ) {
        event.preventDefault();
        step(1);
      } else if (
        event.key === 'ArrowUp' ||
        event.key === 'PageUp' ||
        event.key === 'ArrowLeft'
      ) {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        toOverview();
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(3);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goTo, step, toOverview]);

  /* ---- touch swipe ------------------------------------------------------ */
  const onPointerDown = (event) => {
    if (event.pointerType !== 'touch') return;
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('button, a, input, textarea, select, label, .menu-panel')
    ) {
      return;
    }
    touch.current = { y: event.clientY };
  };

  const onPointerMove = (event) => {
    if (event.pointerType !== 'touch' || !touch.current) return;
    const dy = touch.current.y - event.clientY;
    if (Math.abs(dy) < 48) return;
    touch.current = { y: event.clientY };
    if (view.current.mode === 'overview') {
      if (dy > 0) goTo(0);
      return;
    }
    if (dy < 0 && Math.round(view.current.dial) === 0) {
      toOverview();
      return;
    }
    step(dy > 0 ? 1 : -1);
  };

  const endTouch = () => {
    touch.current = null;
  };

  const loaderHidden = booted;

  return (
    <div
      className={`og-app is-${mode} ${booted ? 'is-booted' : ''} ${
        webgl ? '' : 'is-fallback'
      }`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endTouch}
      onPointerCancel={endTouch}
      onPointerLeave={endTouch}
    >
      <div className="site-bg" aria-hidden="true" />
      <h1 className="sr-only">Opus Geeks — a digital product studio inside the O</h1>

      {webgl ? (
        <>
          <OgCanvas
            view={view}
            markRef={markRef}
            cameraRef={cameraRef}
            pointer={pointer}
            reduced={reduced}
            cardHosts={cardHosts}
            onSelectO={goTo}
            onReady={handleSceneReady}
            onError={handleWebglError}
          />
          {cardHosts.map((hostEl, index) =>
            createPortal(
              <MountedPageCard
                key={SECTIONS[index].id}
                section={SECTIONS[index]}
                index={index}
                mode={mode}
                active={active === index}
                intent={intent}
                onNavigate={goTo}
                onContactIntent={openPlanContact}
              />,
              hostEl
            )
          )}
        </>
      ) : (
        <>
          <div className="og-fallback" aria-hidden="true">
            <span className="og-fallback__o" />
            <span className="og-fallback__g">G</span>
          </div>
          <ChapterChips
            sections={SECTIONS}
            active={active}
            mode={mode}
            cameraRef={cameraRef}
            markRef={markRef}
            fallback
            onSelect={goTo}
          />
          <main className="stage">
            <PageCard
              mode={mode}
              active={active}
              intent={intent}
              onNavigate={goTo}
              onContactIntent={openPlanContact}
            />
          </main>
        </>
      )}

      <div className="vignette" aria-hidden="true" />

      <TopBar mode={mode} onHome={toOverview} onContact={goToContact} />

      <div className={`mark-note ${mode === 'overview' ? 'is-visible' : ''}`} aria-hidden="true">
        <span className="mono">Click the O or a card to enter</span>
        <span className="mark-note__line" />
        <span className="mono">Scroll rotates the O to every chapter</span>
      </div>

      <Hud mode={mode} active={active} onStep={step} onMark={toOverview} />

      <SideMenu
        open={menuOpen}
        active={active}
        onOpen={() => setMenuOpen(true)}
        onClose={() => setMenuOpen(false)}
        onSelect={goTo}
        onOverview={toOverview}
        onContact={goToContact}
      />

      <div className={`loader ${loaderHidden ? 'is-done' : ''}`} aria-hidden={loaderHidden}>
        <div className="loader__mark">
          <span className="loader__o" />
          <span className="loader__g">G</span>
        </div>
        <div className="loader__line">
          <i />
        </div>
        <p className="mono">Opus Geeks / surface 01</p>
      </div>

      <div className="grain" aria-hidden="true" />
    </div>
  );
}
