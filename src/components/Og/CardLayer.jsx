import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { SECTIONS } from '../../data/site';

const CARD_W = 3.0;
const CARD_H = 1.8;
const CARD_DEPTH = 0.02;

/**
 * A single section card as a 3D mesh with HTML overlay via CSS2DObject.
 * The card mesh is parented to a ring anchor so it rotates with the O.
 */
function SectionCard({ index, anchor, active, onSelect }) {
  const section = SECTIONS[index];
  const meshRef = useRef();
  const css2dRef = useRef();

  // Create HTML content once
  const htmlEl = useMemo(() => {
    const el = document.createElement('div');
    el.className = `og-card og-card--${section.id} ${active ? 'is-active' : ''}`;
    el.style.width = `${CARD_W * 140}px`;
    el.style.height = `${CARD_H * 140}px`;
    el.innerHTML = `
      <div class="og-card__bg" />
      <div class="og-card__content">
        <div class="og-card__head">
          <span class="og-card__num">${section.index}</span>
          <h2 class="og-card__title">${section.title}</h2>
        </div>
        <div class="og-card__body">
          ${section.id === 'home' ? `
            <p>Opus Geeks — digital product studio.</p>
            <p class="og-card__cta">Enter the studio →</p>
          ` : section.id === 'about' ? `
            <p>Small team. Wide lens. We build products that earn their place.</p>
          ` : section.id === 'pricing' ? `
            <p>Three ways to work together.</p>
            <ul class="og-card__list">
              <li>Sprint — from $3k</li>
              <li>Build — from $12k</li>
              <li>Partner — custom</li>
            </ul>
          ` : `
            <p>Tell us what you're building.</p>
            <p class="og-card__cta">Start a project →</p>
          `}
        </div>
      </div>
    `;
    return el;
  }, [section, active]);

  // Update HTML when active changes
  useEffect(() => {
    if (css2dRef.current) {
      css2dRef.current.element.className = `og-card og-card--${section.id} ${active ? 'is-active' : ''}`;
    }
  }, [active, section.id]);

  // Attach mesh to anchor
  useEffect(() => {
    if (!anchor || !meshRef.current) return;
    const mesh = meshRef.current;
    mesh.position.copy(anchor.position);
    mesh.quaternion.copy(anchor.quaternion);
    anchor.add(mesh);
    return () => anchor.remove(mesh);
  }, [anchor]);

  return (
    <group>
      <mesh
        ref={meshRef}
        onClick={() => onSelect(index)}
        onPointerOver={() => { if (meshRef.current) meshRef.current.material.opacity = 0.1; }}
        onPointerOut={() => { if (meshRef.current) meshRef.current.material.opacity = 0; }}
      >
        <boxGeometry args={[CARD_W, CARD_H, CARD_DEPTH]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <CSS2DObject
        ref={css2dRef}
        position={[0, 0, CARD_DEPTH / 2 + 0.01]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        {htmlEl}
      </CSS2DObject>
    </group>
  );
}

/**
 * Manages all four cards attached to the ring.
 */
export default function CardLayer({ anchors, activeIndex, onSelect }) {
  return (
    <>
      {SECTIONS.map((_, i) => (
        <SectionCard
          key={i}
          index={i}
          anchor={anchors[i]}
          active={i === activeIndex}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
