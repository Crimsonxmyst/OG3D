import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import helvetiker from 'three/examples/fonts/helvetiker_bold.typeface.json';

/**
 * Build the "OG" 3D logo as a single group.
 * - O: thick torus tube with procedural gradient material.
 * - G: extruded text next to the O.
 */
export function createOgLogo() {
  const group = new THREE.Group();

  // Gradient texture for O tube: purple → cyan along the tube (U coordinate)
  const gradCanvas = document.createElement('canvas');
  gradCanvas.width = 1024;
  gradCanvas.height = 64;
  const gctx = gradCanvas.getContext('2d');
  const grad = gctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0.00, '#623595'); // purple
  grad.addColorStop(0.50, '#4a2a7a');
  grad.addColorStop(1.00, '#009ee1'); // cyan
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 1024, 64);
  const gradTex = new THREE.CanvasTexture(gradCanvas);
  gradTex.wrapS = THREE.RepeatWrapping;
  gradTex.colorSpace = THREE.SRGBColorSpace;
  gradTex.anisotropy = 4;

  // O ring: thick tube so cards can sit "on" it
  const RING_RADIUS = 1.2;
  const TUBE_RADIUS = 0.38;
  const ringGeo = new THREE.TorusGeometry(RING_RADIUS, TUBE_RADIUS, 64, 160);
  ringGeo.rotateX(Math.PI / 2); // lay flat in XZ plane
  const ringMat = new THREE.MeshPhysicalMaterial({
    map: gradTex,
    metalness: 0.85,
    roughness: 0.18,
    clearcoat: 0.6,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.3,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.x = -1.8;
  ring.userData.isRing = true;
  group.add(ring);

  // G — extruded text, matching visual weight
  const font = new FontLoader().parse(helvetiker);
  const textGeo = new TextGeometry('G', {
    font,
    size: 2.0,
    height: 0.38,
    curveSegments: 16,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.018,
    bevelSegments: 4,
  });
  textGeo.computeBoundingBox();
  const bbox = textGeo.boundingBox;
  textGeo.translate(
    -(bbox.max.x + bbox.min.x) / 2,
    -(bbox.max.y + bbox.min.y) / 2,
    -(bbox.max.z + bbox.min.z) / 2
  );
  const textMat = new THREE.MeshPhysicalMaterial({
    color: '#009ee1',
    metalness: 0.75,
    roughness: 0.25,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.1,
  });
  const gMesh = new THREE.Mesh(textGeo, textMat);
  gMesh.position.x = 1.1;
  group.add(gMesh);

  // Store geometry params for card placement
  group.userData = {
    ringRadius: RING_RADIUS,
    tubeRadius: TUBE_RADIUS,
    ringCenter: new THREE.Vector3(-1.8, 0, 0),
  };

  return group;
}
