import * as THREE from 'three';
import { OG } from './constants';

const TAU = Math.PI * 2;

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function makeTexture(canvas, renderer, { srgb = false } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = renderer?.capabilities?.getMaxAnisotropy?.() ?? 4;
  t.needsUpdate = true;
  return t;
}

/**
 * Procedural planar textures for the thick 3D O.
 * UVs on the extruded O are normalized from world (x, y) in [-maxR, +maxR]
 * with v = 0 at top (+maxR) and v = 1 at bottom (-maxR).
 */
export function createRingTextures(renderer) {
  const S = 2048;
  const cx = S / 2;
  const cy = S / 2;
  const maxR = OG.ringOuter + OG.ringBevelSize;
  const toPx = (worldVal) => (worldVal / (maxR * 2)) * S;
  const rInPx = toPx(OG.ringInner);
  const rOutPx = toPx(OG.ringOuter);
  const rMidPx = toPx(OG.ringMid);
  const cardWPx = toPx(OG.cardWidth);
  const cardHPx = toPx(OG.cardHeight);

  /* ------------------------------------------------------------------ */
  /* Colour — 90deg brand gradient (#623595 -> #009ee1) + machined cues  */
  /* ------------------------------------------------------------------ */
  const { canvas: cColor, ctx: cc } = makeCanvas(S, S);

  const grad = cc.createLinearGradient(0, 0, S, 0);
  grad.addColorStop(0.0, '#623595');
  grad.addColorStop(0.32, '#4e48aa');
  grad.addColorStop(0.68, '#1f79ca');
  grad.addColorStop(1.0, '#009ee1');
  cc.fillStyle = grad;
  cc.fillRect(0, 0, S, S);

  // Subtle vertical depth shading so top/bottom bevels feel sculpted
  const vShade = cc.createRadialGradient(cx, cy, rInPx * 0.85, cx, cy, rOutPx * 1.04);
  vShade.addColorStop(0, 'rgba(10, 4, 24, 0.42)');
  vShade.addColorStop(0.18, 'rgba(255, 255, 255, 0.08)');
  vShade.addColorStop(0.55, 'rgba(255, 255, 255, 0.04)');
  vShade.addColorStop(0.92, 'rgba(18, 12, 42, 0.14)');
  vShade.addColorStop(1, 'rgba(8, 3, 20, 0.48)');
  cc.fillStyle = vShade;
  cc.fillRect(0, 0, S, S);

  // Concentric brushed metal grooves across the ring face
  let seed = 17;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 1400; i++) {
    const r = rInPx + rnd() * (rOutPx - rInPx);
    const a0 = rnd() * TAU;
    const span = 0.08 + rnd() * 0.45;
    cc.beginPath();
    cc.arc(cx, cy, r, a0, a0 + span);
    cc.strokeStyle =
      rnd() > 0.5
        ? `rgba(255, 255, 255, ${0.015 + rnd() * 0.04})`
        : `rgba(8, 4, 24, ${0.02 + rnd() * 0.05})`;
    cc.lineWidth = rnd() > 0.8 ? 1.5 : 0.8;
    cc.stroke();
  }

  // Diagonal specular metallic sheen
  const sheen = cc.createLinearGradient(0, S * 0.15, S, S * 0.85);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.42, 'rgba(220,240,255,0.06)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(0.58, 'rgba(220,240,255,0.05)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  cc.fillStyle = sheen;
  cc.fillRect(0, 0, S, S);

  // Outer & inner precision tick rings
  const tickCount = 144;
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * TAU;
    const major = i % 12 === 0;
    const mid = i % 3 === 0;
    const len = major ? 18 : mid ? 11 : 6;
    const r0 = rOutPx - 14;
    const r1 = r0 - len;
    cc.beginPath();
    cc.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    cc.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    cc.strokeStyle = major ? 'rgba(235, 246, 255, 0.55)' : 'rgba(210, 232, 255, 0.22)';
    cc.lineWidth = major ? 2 : 1;
    cc.stroke();
  }

  // Radial panel seams at the diagonals between the 4 card stations
  const seamAngles = [45, 135, 225, 315].map((d) => (d * Math.PI) / 180);
  seamAngles.forEach((a) => {
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    cc.beginPath();
    cc.moveTo(cx + cos * (rInPx - 4), cy + sin * (rInPx - 4));
    cc.lineTo(cx + cos * (rOutPx + 4), cy + sin * (rOutPx + 4));
    cc.strokeStyle = 'rgba(10, 5, 28, 0.55)';
    cc.lineWidth = 3;
    cc.stroke();

    // Twin fasteners near inner & outer edge of each seam
    [rInPx + 26, rOutPx - 26].forEach((sr) => {
      const px = cx + cos * sr;
      const py = cy + sin * sr;
      cc.beginPath();
      cc.arc(px, py, 4, 0, TAU);
      cc.fillStyle = 'rgba(224, 242, 255, 0.45)';
      cc.fill();
      cc.beginPath();
      cc.arc(px + 1, py + 1, 2, 0, TAU);
      cc.fillStyle = 'rgba(12, 6, 30, 0.65)';
      cc.fill();
    });
  });

  // Recessed machined dock bays at the 4 cardinal stations (12, 3, 6, 9 o'clock)
  const bayAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  bayAngles.forEach((rot) => {
    cc.save();
    cc.translate(cx, cy);
    cc.rotate(rot);
    cc.translate(0, -rMidPx);
    const bw = cardWPx + 26;
    const bh = cardHPx + 26;
    const r = 18;
    const x = -bw / 2;
    const y = -bh / 2;
    cc.fillStyle = 'rgba(8, 5, 22, 0.28)';
    cc.beginPath();
    cc.moveTo(x + r, y);
    cc.lineTo(x + bw - r, y);
    cc.quadraticCurveTo(x + bw, y, x + bw, y + r);
    cc.lineTo(x + bw, y + bh - r);
    cc.quadraticCurveTo(x + bw, y + bh, x + bw - r, y + bh);
    cc.lineTo(x + r, y + bh);
    cc.quadraticCurveTo(x, y + bh, x, y + bh - r);
    cc.lineTo(x, y + r);
    cc.quadraticCurveTo(x, y, x + r, y);
    cc.closePath();
    cc.fill();
    cc.strokeStyle = 'rgba(220, 242, 255, 0.22)';
    cc.lineWidth = 2;
    cc.stroke();
    cc.restore();
  });

  /* ------------------------------------------------------------------ */
  /* Detail (roughness / bump)                                          */
  /* ------------------------------------------------------------------ */
  const DS = 1024;
  const dcx = DS / 2;
  const dcy = DS / 2;
  const dScale = DS / S;
  const { canvas: cDetail, ctx: dc } = makeCanvas(DS, DS);
  dc.fillStyle = 'rgb(132, 76, 210)';
  dc.fillRect(0, 0, DS, DS);

  for (let i = 0; i < 650; i++) {
    const r = (rInPx + rnd() * (rOutPx - rInPx)) * dScale;
    const a0 = rnd() * TAU;
    const span = 0.1 + rnd() * 0.5;
    dc.beginPath();
    dc.arc(dcx, dcy, r, a0, a0 + span);
    dc.strokeStyle = `rgba(180, ${60 + Math.floor(rnd() * 65)}, 220, 0.14)`;
    dc.lineWidth = 1;
    dc.stroke();
  }

  seamAngles.forEach((a) => {
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    dc.beginPath();
    dc.moveTo(dcx + cos * rInPx * dScale, dcy + sin * rInPx * dScale);
    dc.lineTo(dcx + cos * rOutPx * dScale, dcy + sin * rOutPx * dScale);
    dc.strokeStyle = 'rgb(45, 165, 140)';
    dc.lineWidth = 2;
    dc.stroke();
  });

  /* ------------------------------------------------------------------ */
  /* Emissive — subtle gradient pinstripes on rims & bay corner ticks   */
  /* ------------------------------------------------------------------ */
  const { canvas: cEm, ctx: ec } = makeCanvas(DS, DS);
  ec.fillStyle = '#000';
  ec.fillRect(0, 0, DS, DS);

  const emGrad = ec.createLinearGradient(0, 0, DS, 0);
  emGrad.addColorStop(0.0, 'rgba(130, 74, 214, 0.85)');
  emGrad.addColorStop(0.5, 'rgba(72, 128, 232, 0.85)');
  emGrad.addColorStop(1.0, 'rgba(0, 186, 255, 0.9)');

  // Inner and outer rim glowing pinstripes
  ec.strokeStyle = emGrad;
  ec.lineWidth = 2.5;
  ec.beginPath();
  ec.arc(dcx, dcy, (rInPx + 8) * dScale, 0, TAU);
  ec.stroke();
  ec.beginPath();
  ec.arc(dcx, dcy, (rOutPx - 8) * dScale, 0, TAU);
  ec.stroke();

  // Subtle glowing corner ticks around each card bay
  bayAngles.forEach((rot) => {
    ec.save();
    ec.translate(dcx, dcy);
    ec.rotate(rot);
    ec.translate(0, -rMidPx * dScale);
    const hw = ((cardWPx + 28) * dScale) / 2;
    const hh = ((cardHPx + 28) * dScale) / 2;
    const cLen = 14;
    ec.strokeStyle = 'rgba(92, 200, 255, 0.65)';
    ec.lineWidth = 2;
    [
      [-hw, -hh, 1, 1],
      [hw, -hh, -1, 1],
      [-hw, hh, 1, -1],
      [hw, hh, -1, -1],
    ].forEach(([bx, by, sx, sy]) => {
      ec.beginPath();
      ec.moveTo(bx + sx * cLen, by);
      ec.lineTo(bx, by);
      ec.lineTo(bx, by + sy * cLen);
      ec.stroke();
    });
    ec.restore();
  });

  const map = makeTexture(cColor, renderer, { srgb: true });
  const detail = makeTexture(cDetail, renderer);
  const emissive = makeTexture(cEm, renderer, { srgb: true });

  return {
    map,
    detail,
    emissive,
    dispose() {
      map.dispose();
      detail.dispose();
      emissive.dispose();
    },
  };
}

/**
 * Brushed metallic purple-to-cyan gradient texture for the 3D G.
 */
export function createGTexture(renderer) {
  const S = 1024;
  const { canvas, ctx } = makeCanvas(S, S);

  const grad = ctx.createLinearGradient(0, 0, S, 0);
  grad.addColorStop(0.0, '#4f46a8');
  grad.addColorStop(0.42, '#2874c6');
  grad.addColorStop(1.0, '#009ee1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Subtle vertical sheen so the extruded letter has metallic depth
  const sheen = ctx.createLinearGradient(0, 0, 0, S);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(1, 'rgba(8, 12, 32, 0.22)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, S, S);

  let seed = 31;
  const rnd = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 2400; i++) {
    const y = rnd() * S;
    const x = rnd() * S;
    ctx.strokeStyle =
      rnd() > 0.5
        ? `rgba(220, 244, 255, ${0.025 + rnd() * 0.06})`
        : `rgba(10, 14, 40, ${0.03 + rnd() * 0.07})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 50 + rnd() * 240, y + (rnd() - 0.5) * 2);
    ctx.stroke();
  }

  return makeTexture(canvas, renderer, { srgb: true });
}

/** Radial white glow used by atmospheric sprites behind the mark. */
export function createGlowTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,255,255,0.48)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
