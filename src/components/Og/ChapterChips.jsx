import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OG, pixelsPerUnit } from './constants';
import { useMediaQuery } from '../../hooks/useMediaQuery';

/**
 * Chapter chips live on the boundary of the O.
 *
 * Positions are projected from the actual R3F camera every frame, so the chips
 * stay welded to the ring while the camera dollies and the ring spins. On
 * narrow screens (and if WebGL is unavailable) they collapse into a dock,
 * because diagonals of the O fall outside a portrait viewport.
 */
export default function ChapterChips({
  sections,
  active,
  mode,
  cameraRef,
  markRef,
  fallback,
  onSelect,
}) {
  const docked = useMediaQuery('(max-width: 900px), (orientation: portrait)');
  const useDock = fallback || docked;
  const anchors = useRef([]);
  const vec = useRef(new THREE.Vector3());
  const vec2 = useRef(new THREE.Vector3());

  useEffect(() => {
    if (useDock) return undefined;
    let raf = 0;

    const place = () => {
      const cam = cameraRef.current;
      const mark = markRef.current;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const refPpu = pixelsPerUnit(1600, h);
      if (cam && mark) {
        for (let i = 0; i < anchors.current.length; i++) {
          const el = anchors.current[i];
          if (!el) continue;
          const a = sections[i].angle * (Math.PI / 180);
          const v = vec.current.set(
            Math.cos(a) * OG.ringMid,
            Math.sin(a) * OG.ringMid,
            OG.cardZ
          );
          mark.localToWorld(v);
          v.project(cam);
          const x = (v.x * 0.5 + 0.5) * w;
          const y = (-v.y * 0.5 + 0.5) * h;

          const v2 = vec2.current.set(
            Math.cos(a) * OG.ringMid + 100,
            Math.sin(a) * OG.ringMid,
            OG.cardZ
          );
          mark.localToWorld(v2);
          v2.project(cam);
          const x2 = (v2.x * 0.5 + 0.5) * w;
          const ppu = Math.abs(x2 - x) / 100;
          const scale = THREE.MathUtils.clamp(ppu / refPpu, 0.78, 1.06);

          el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
          el.style.opacity = '1';
        }
      }
      raf = requestAnimationFrame(place);
    };

    raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [cameraRef, markRef, sections, useDock]);

  return (
    <>
      {!useDock && (
        <div
          className={`chapter-chips ${mode === 'overview' ? 'is-overview' : 'is-page'}`}
          role="navigation"
          aria-label="Chapters"
        >
          {sections.map((section, i) => (
            <div
              className="chip-anchor"
              key={section.id}
              ref={(el) => {
                anchors.current[i] = el;
              }}
            >
              <button
                type="button"
                className={`chapter-chip ${active === i ? 'is-active' : ''}`}
                onClick={() => onSelect(i)}
                aria-label={`Open ${section.label}, chapter ${section.index}`}
                aria-current={active === i ? 'true' : undefined}
              >
                <span className="chapter-chip__paper" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="chapter-chip__copy">
                  <b>{section.index}</b>
                  <span>{section.label}</span>
                </span>
              </button>
            </div>
          ))}
        </div>
      )}

      {useDock && (
        <nav className="chapter-dock" aria-label="Chapters">
          {sections.map((section, i) => (
            <button
              type="button"
              key={section.id}
              className={`dock-chip ${active === i ? 'is-active' : ''}`}
              onClick={() => onSelect(i)}
              aria-current={active === i ? 'true' : undefined}
            >
              <i aria-hidden="true" />
              <span>{section.label}</span>
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
