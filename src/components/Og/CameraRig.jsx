import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { overviewShot, pageShot } from './constants';

/**
 * One camera, two places it can be:
 *   overview — frames the full 3D "OG" lockup
 *   page     — zoomed right onto the O's 12 o'clock boundary where the active card sits
 */
export default function CameraRig({ view, cameraRef, pointer, reduced }) {
  const { camera, size } = useThree();
  const state = useRef({ x: null, y: null, z: null, px: 0, py: 0 });

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera, cameraRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = size.width / Math.max(1, size.height);
    const page = view.current.mode === 'page';
    const shot = page ? pageShot(aspect) : overviewShot(aspect);

    if (state.current.z === null) {
      // Gentle entrance dolly on initial mount
      state.current.x = shot.x;
      state.current.y = shot.y;
      state.current.z = shot.z + 900;
    }

    const speed = reduced ? 12 : 3.2;
    state.current.x = THREE.MathUtils.damp(state.current.x, shot.x, speed, dt);
    state.current.y = THREE.MathUtils.damp(state.current.y, shot.y, speed, dt);
    state.current.z = THREE.MathUtils.damp(state.current.z, shot.z, speed, dt);

    const ampX = page ? 28 : 160;
    const ampY = page ? 18 : 90;
    state.current.px = THREE.MathUtils.damp(
      state.current.px,
      reduced ? 0 : pointer.current.x * ampX,
      2.4,
      dt
    );
    state.current.py = THREE.MathUtils.damp(
      state.current.py,
      reduced ? 0 : pointer.current.y * ampY,
      2.4,
      dt
    );

    const x = state.current.x + state.current.px;
    const y = state.current.y + state.current.py;
    camera.position.set(x, y, state.current.z);
    camera.lookAt(x, y, state.current.z - 5000);
  });

  return null;
}
