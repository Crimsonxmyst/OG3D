import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import helvetiker from 'three/examples/fonts/helvetiker_bold.typeface.json';
import { OG } from './constants';
import {
  createGlowTexture,
  createGTexture,
  createRingTextures,
} from './textures';

const TAU = Math.PI * 2;

const CARD_STATIONS = [
  { x: 0, y: OG.ringMid, rotZ: 0 }, // 01 Home (12 o'clock)
  { x: OG.ringMid, y: 0, rotZ: -Math.PI / 2 }, // 02 About (3 o'clock)
  { x: 0, y: -OG.ringMid, rotZ: -Math.PI }, // 03 Pricing (6 o'clock)
  { x: -OG.ringMid, y: 0, rotZ: Math.PI / 2 }, // 04 Contact (9 o'clock)
];

/* -------------------------------------------------------------------------- */
/*  Mounted CSS3D page station on the O boundary                              */
/* -------------------------------------------------------------------------- */

function CardStation({ hostEl, station }) {
  const groupRef = useRef();

  useEffect(() => {
    const group = groupRef.current;
    if (!group || !hostEl) return undefined;

    const obj = new CSS3DObject(hostEl);
    obj.position.set(0, 0, 0);
    group.add(obj);

    return () => {
      group.remove(obj);
    };
  }, [hostEl]);

  return (
    <group
      ref={groupRef}
      position={[station.x, station.y, OG.cardZ]}
      rotation={[0, 0, station.rotZ]}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  O — thick sculpted 3D ring carrying the 4 page cards on its boundary      */
/* -------------------------------------------------------------------------- */

function Ring({ view, cardHosts, onSelectO }) {
  const { gl } = useThree();
  const spin = useRef();
  const angle = useRef(0);
  const textures = useMemo(() => createRingTextures(gl), [gl]);

  useEffect(() => () => textures.dispose(), [textures]);

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, OG.ringOuter, 0, TAU, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, OG.ringInner, 0, TAU, true);
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: OG.ringDepth,
      bevelEnabled: true,
      bevelThickness: OG.ringBevelThickness,
      bevelSize: OG.ringBevelSize,
      bevelSegments: 8,
      curveSegments: 128,
    });
    geo.translate(0, 0, -OG.ringDepth / 2);

    // Map planar (x, y) into [0, 1] UVs so the 90deg gradient & machined bays align cleanly
    const maxR = OG.ringOuter + OG.ringBevelSize;
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv.setXY(i, (x + maxR) / (maxR * 2), (maxR - y) / (maxR * 2));
    }
    uv.needsUpdate = true;
    return geo;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target =
      view.current.mode === 'page' ? view.current.dial * (Math.PI / 2) : 0;
    angle.current = THREE.MathUtils.damp(angle.current, target, 4.2, dt);
    if (spin.current) {
      spin.current.rotation.z = angle.current;
    }
  });

  const handleClick = (e) => {
    if (view.current.mode !== 'overview') return;
    e.stopPropagation();
    document.body.style.cursor = '';
    onSelectO?.(0);
  };

  const handlePointerOver = (e) => {
    if (view.current.mode !== 'overview') return;
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    document.body.style.cursor = '';
  };

  return (
    <group ref={spin}>
      <mesh
        geometry={geometry}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshPhysicalMaterial
          map={textures.map}
          bumpMap={textures.detail}
          bumpScale={14}
          roughnessMap={textures.detail}
          metalnessMap={textures.detail}
          metalness={0.86}
          roughness={0.34}
          clearcoat={0.75}
          clearcoatRoughness={0.22}
          envMapIntensity={1.35}
          emissiveMap={textures.emissive}
          emissive="#ffffff"
          emissiveIntensity={0.9}
        />
      </mesh>

      {cardHosts.map((hostEl, i) => (
        <CardStation key={i} hostEl={hostEl} station={CARD_STATIONS[i]} />
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  G — properly extruded & beveled 3D letter beside the O                    */
/* -------------------------------------------------------------------------- */

function LetterG() {
  const { gl } = useThree();
  const gTexture = useMemo(() => createGTexture(gl), [gl]);

  useEffect(() => () => gTexture.dispose(), [gTexture]);

  const { geometry, width } = useMemo(() => {
    const font = new FontLoader().parse(helvetiker);
    // Estimate cap height scale first so depth/bevel match the O's thickness
    const probe = new TextGeometry('G', {
      font,
      size: 1,
      depth: 0.06,
      curveSegments: 8,
      bevelEnabled: false,
    });
    probe.computeBoundingBox();
    const rawHeight = probe.boundingBox.max.y - probe.boundingBox.min.y;
    probe.dispose();

    const scale = OG.gCapHeight / rawHeight;
    const raw = new TextGeometry('G', {
      font,
      size: 1,
      depth: OG.ringDepth / scale,
      curveSegments: 24,
      bevelEnabled: true,
      bevelThickness: OG.ringBevelThickness / scale,
      bevelSize: OG.ringBevelSize / scale,
      bevelSegments: 8,
    });

    raw.scale(scale, scale, scale);
    raw.computeBoundingBox();
    const b = raw.boundingBox;
    const w = b.max.x - b.min.x;
    const h = b.max.y - b.min.y;
    raw.translate(
      -(b.max.x + b.min.x) / 2,
      -(b.max.y + b.min.y) / 2,
      -(b.max.z + b.min.z) / 2
    );
    raw.computeBoundingBox();
    const nb = raw.boundingBox;

    // Normalize UVs left-to-right for the 90deg purple-to-cyan gradient
    const pos = raw.attributes.position;
    const uv = raw.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv.setXY(i, (x - nb.min.x) / w, (nb.max.y - y) / h);
    }
    uv.needsUpdate = true;
    return { geometry: raw, width: w };
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const x = OG.ringOuter + OG.ringBevelSize + OG.gGap + width / 2;

  return (
    <mesh geometry={geometry} position={[x, 0, 0]} rotation={[0, -0.04, 0]}>
      <meshPhysicalMaterial
        map={gTexture}
        metalness={0.86}
        roughness={0.26}
        clearcoat={0.75}
        clearcoatRoughness={0.2}
        envMapIntensity={1.35}
        emissive="#0c2648"
        emissiveIntensity={0.35}
      />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/*  Atmospheric props                                                         */
/* -------------------------------------------------------------------------- */

function Glow({ position, scale, color, opacity = 0.5 }) {
  const map = useMemo(() => createGlowTexture(), []);
  useEffect(() => () => map.dispose(), [map]);

  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={map}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        depthTest
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

function FixedHalo() {
  const ringGeo = useMemo(
    () => new THREE.TorusGeometry(OG.ringOuter + 180, 4.5, 8, 240),
    []
  );
  const dotGeo = useMemo(() => new THREE.CircleGeometry(18, 16), []);

  useEffect(() => {
    return () => {
      ringGeo.dispose();
      dotGeo.dispose();
    };
  }, [ringGeo, dotGeo]);

  return (
    <group>
      <mesh geometry={ringGeo}>
        <meshBasicMaterial
          color="#5ca4f2"
          transparent
          opacity={0.22}
          toneMapped={false}
        />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (90 - i * 90) * (Math.PI / 180);
        const r = OG.ringOuter + 180;
        return (
          <mesh
            key={i}
            geometry={dotGeo}
            position={[Math.cos(a) * r, Math.sin(a) * r, 0]}
          >
            <meshBasicMaterial
              color={i % 2 === 0 ? '#9c6eff' : '#00b7ff'}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function Dust({ reduced }) {
  const purpleRef = useRef();
  const cyanRef = useRef();

  const { purpleGeo, cyanGeo } = useMemo(() => {
    const build = (seedStart, count) => {
      const positions = new Float32Array(count * 3);
      let seed = seedStart;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (rnd() - 0.5) * 11000 + 1400;
        positions[i * 3 + 1] = (rnd() - 0.5) * 6500;
        positions[i * 3 + 2] = (rnd() - 0.5) * 3500 - 700;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      return g;
    };
    return { purpleGeo: build(13, 120), cyanGeo: build(47, 120) };
  }, []);

  useEffect(() => {
    return () => {
      purpleGeo.dispose();
      cyanGeo.dispose();
    };
  }, [purpleGeo, cyanGeo]);

  useFrame((state, delta) => {
    if (reduced) return;
    const t = state.clock.elapsedTime;
    if (purpleRef.current) {
      purpleRef.current.rotation.z += delta * 0.004;
      purpleRef.current.position.y = Math.sin(t * 0.18) * 28;
    }
    if (cyanRef.current) {
      cyanRef.current.rotation.z -= delta * 0.003;
      cyanRef.current.position.y = Math.cos(t * 0.16) * 24;
    }
  });

  return (
    <>
      <points ref={purpleRef} geometry={purpleGeo} frustumCulled={false}>
        <pointsMaterial
          size={18}
          sizeAttenuation
          color="#9c6eff"
          transparent
          opacity={0.48}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
      <points ref={cyanRef} geometry={cyanGeo} frustumCulled={false}>
        <pointsMaterial
          size={18}
          sizeAttenuation
          color="#26c3ff"
          transparent
          opacity={0.48}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  The 3D OG Mark                                                            */
/* -------------------------------------------------------------------------- */

export default function OgMark({
  markRef,
  view,
  reduced,
  pointer,
  cardHosts,
  onSelectO,
}) {
  const tilt = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    return () => {
      document.body.style.cursor = '';
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const page = view.current.mode === 'page';
    const ampX = reduced ? 0 : page ? 0.008 : 0.032;
    const ampY = reduced ? 0 : page ? 0.012 : 0.045;
    const px = pointer.current.x;
    const py = pointer.current.y;
    tilt.current.x = THREE.MathUtils.damp(tilt.current.x, -py * ampX, 2.4, dt);
    tilt.current.y = THREE.MathUtils.damp(tilt.current.y, px * ampY, 2.4, dt);
    if (markRef.current) {
      markRef.current.rotation.x = tilt.current.x;
      markRef.current.rotation.y = tilt.current.y;
      markRef.current.position.y = reduced || page ? 0 : Math.sin(t * 0.28) * 14;
    }
  });

  return (
    <group ref={markRef}>
      <Glow position={[-200, 0, -1100]} scale={6800} color="#623595" opacity={0.48} />
      <Glow position={[3100, 0, -1100]} scale={6400} color="#009ee1" opacity={0.36} />
      <Ring view={view} cardHosts={cardHosts} onSelectO={onSelectO} />
      <FixedHalo />
      <LetterG />
      <Dust reduced={reduced} />
    </group>
  );
}
