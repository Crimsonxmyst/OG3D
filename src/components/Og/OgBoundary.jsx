import { useRef, useEffect, useLayoutEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createOgLogo } from './OgLogo';

/**
 * The O boundary ring that holds all four section cards.
 * The ring itself rotates; cards are parented to it at 90° intervals.
 * Camera dollies in/out but does NOT fly through the ring.
 */
export default function OgBoundary({ cameraRef, view, pointer, reduced }) {
  const groupRef = useRef();
  const ringRef = useRef();
  const anchorsRef = useRef([]);
  const rotation = useRef(0);
  const targetRotation = useRef(0);
  const dolly = useRef(5);
  const targetDolly = useRef(5);

  // Build the OG logo once
  const logo = useMemo(() => createOgLogo(), []);

  useLayoutEffect(() => {
    if (groupRef.current && logo) {
      groupRef.current.add(logo);
      ringRef.current = logo.children[0]; // the torus
    }
    return () => {
      if (groupRef.current) groupRef.current.clear();
    };
  }, [logo]);

  // Create 4 invisible card anchor points on the ring
  useEffect(() => {
    if (!ringRef.current) return;
    const { ringRadius } = logo.userData;
    for (let i = 0; i < 4; i++) {
      const anchor = new THREE.Object3D();
      const angle = (i * Math.PI) / 2; // 0, 90, 180, 270
      // Place anchors on the outer surface of the tube
      anchor.position.set(
        Math.cos(angle) * ringRadius,
        Math.sin(angle) * ringRadius,
        0
      );
      // Face inward toward ring center
      anchor.lookAt(0, 0, 0);
      anchor.rotateY(Math.PI);
      anchor.userData.index = i;
      ringRef.current.add(anchor);
      anchorsRef.current[i] = anchor;
    }
    return () => {
      anchorsRef.current.forEach((a) => a?.parent?.remove(a));
      anchorsRef.current = [];
    };
  }, [logo]);

  // Smooth rotation + dolly
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    // Rotate ring toward target
    rotation.current = THREE.MathUtils.lerp(rotation.current, targetRotation.current, 8 * dt);
    if (groupRef.current) groupRef.current.rotation.z = rotation.current;

    // Dolly camera
    dolly.current = THREE.MathUtils.lerp(dolly.current, targetDolly.current, 5 * dt);
    if (cameraRef.current) {
      cameraRef.current.position.z = dolly.current;
    }
  });

  // Public API for page navigation
  const api = useMemo(
    () => ({
      goToPage(index) {
        targetRotation.current = -index * (Math.PI / 2);
        targetDolly.current = 2.8;
      },
      goHome() {
        targetRotation.current = 0;
        targetDolly.current = 5;
      },
      getAnchor(index) {
        return anchorsRef.current[index];
      },
      getAnchors() {
        return anchorsRef.current;
      },
    }),
    []
  );

  // Expose API via ref callback pattern
  useEffect(() => {
    if (view && view.current) {
      view.current.boundaryApi = api;
    }
  }, [api, view]);

  return (
    <group ref={groupRef}>
      <primitive object={logo} />
    </group>
  );
}
