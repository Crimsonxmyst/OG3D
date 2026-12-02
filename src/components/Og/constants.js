import { MathUtils } from 'three';

export const DEG = Math.PI / 180;

/**
 * Geometry of the 3D OG mark in pixel-matched world units.
 * Using 1 world unit = 1 CSS px on the mounted cards keeps CSS3DObject at scale 1.0
 * so browser text rasterization stays razor sharp at every zoom level.
 */
export const OG = {
  // O ring dimensions (thick machined boundary so 1020x645 cards sit inside the plateau)
  ringInner: 660,
  ringOuter: 1620,
  ringMid: 1140,
  ringDepth: 280,
  ringBevelThickness: 60,
  ringBevelSize: 50,
  ringFrontZ: 200, // ringDepth / 2 + ringBevelThickness

  // Mounted page card dimensions on the O's front boundary
  cardWidth: 1020,
  cardHeight: 645,
  cardZ: 210,

  // Extruded G beside the O (matching height & depth)
  gCapHeight: 3320,
  gGap: 250,

  // Camera framing
  fov: 35,
  markCenterX: 1350,
  overviewWidth: 7400,
  overviewHeight: 4300,
};

const TAN_HALF_FOV = Math.tan((OG.fov / 2) * DEG);

/**
 * Overview shot: frames the full 3D "OG" lockup cleanly across desktop and mobile.
 */
export function overviewShot(aspect) {
  const safeAspect = Math.max(0.45, aspect);
  const fitByWidth = OG.overviewWidth / (2 * TAN_HALF_FOV * safeAspect);
  const fitByHeight = OG.overviewHeight / (2 * TAN_HALF_FOV);
  return {
    x: OG.markCenterX,
    y: 0,
    z: Math.max(fitByWidth, fitByHeight),
  };
}

/**
 * Zoomed-in page shot: centers on the 12 o'clock station (0, ringMid) on the O boundary
 * while keeping the thick curved O boundary visible around the active card.
 */
export function pageShot(aspect) {
  const safeAspect = Math.max(0.45, aspect);
  const k = MathUtils.smoothstep(safeAspect, 0.75, 1.5);
  const heightPad = 1.24 + (1.3 - 1.24) * k;
  const widthPad = 1.14 + (1.22 - 1.14) * k;
  const fitByHeight = (OG.cardHeight * heightPad) / (2 * TAN_HALF_FOV);
  const fitByWidth = (OG.cardWidth * widthPad) / (2 * TAN_HALF_FOV * safeAspect);
  return {
    x: 0,
    y: OG.ringMid,
    z: OG.cardZ + Math.max(fitByHeight, fitByWidth),
  };
}

/** Screen pixels per world unit at a given camera z / viewport height. */
export function pixelsPerUnit(z, viewportHeight) {
  return viewportHeight / 2 / (TAN_HALF_FOV * z);
}
