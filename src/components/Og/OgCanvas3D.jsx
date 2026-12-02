import { useRef, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useFrame, useThree } from '@react-three/fiber';
import OgBoundary from './OgBoundary';
import CardLayer from './CardLayer';
import { SECTIONS } from '../../data/site';

/** PMREM environment from RoomEnvironment */
function StudioEnv() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene]);
  return null;
}

/** Lights */
function Lights() {
  return (
    <>
      <ambientLight intensity={0.35} color="#623595" />
      <directionalLight position={[5, 10, 7]} intensity={2.8} color="#ffffff" />
      <directionalLight position={[-5, 5, -5]} intensity={1.4} color="#009ee1" />
      <pointLight position={[0, 3, 5]} intensity={35} distance={15} decay={2} color="#623595" />
      <pointLight position={[0, -3, 4]} intensity={20} distance={12} decay={2} color="#009ee1" />
    </>
  );
}

/** Subtle particles inside the ring */
function RingDust() {
  const ref = useRef();
  const geo = useRef();
  useEffect(() => {
    const count = 500;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 0.4 + Math.random() * 0.9;
      const a = Math.random() * Math.PI * 2;
      const h = (Math.random() - 0.5) * 1.4;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = h;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.current = g;
    return () => g.dispose();
  }, []);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.03;
  });
  return (
    <points ref={ref} geometry={geo.current}>
      <pointsMaterial size={0.012} color="#ad86ff" transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

/** Camera rig: simple dolly + pointer parallax */
function CameraRig({ cameraRef, view, pointer, reduced }) {
  const { camera } = useThree();
  const pos = useRef(new THREE.Vector3(0, 0, 5));
  const target = useRef(new THREE.Vector3(0, 0, 0));
  useEffect(() => { cameraRef.current = camera; }, [camera, cameraRef]);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const targetZ = view.mode === 'page' ? 2.8 : 5;
    pos.current.z = THREE.MathUtils.lerp(pos.current.z, targetZ, 3 * d);
    const px = reduced ? 0 : pointer.current.x * 0.35;
    const py = reduced ? 0 : -pointer.current.y * 0.25;
    pos.current.x = THREE.MathUtils.lerp(pos.current.x, px, 2 * d);
    pos.current.y = THREE.MathUtils.lerp(pos.current.y, py, 2 * d);
    camera.position.copy(pos.current);
    camera.lookAt(target.current);
  });
  return null;
}

/** CSS2D renderer overlay */
function Css2dOverlay() {
  const { gl, size } = useThree();
  const rendererRef = useRef();
  useEffect(() => {
    const r = new CSS2DRenderer();
    r.setSize(size.width, size.height);
    r.domElement.style.position = 'absolute';
    r.domElement.style.top = '0';
    r.domElement.style.pointerEvents = 'none';
    r.domElement.className = 'css2d-overlay';
    gl.domElement.parentElement.appendChild(r.domElement);
    rendererRef.current = r;
    return () => { r.domElement.remove(); r.dispose(); };
  }, [gl, size]);
  useFrame((state) => {
    if (rendererRef.current) rendererRef.current.render(state.scene, state.camera);
  });
  return null;
}

/** Main 3D scene */
function Scene({ cameraRef, view, pointer, reduced, onError, onReady }) {
  const boundaryRef = useRef();
  const [anchors, setAnchors] = useState([]);
  const readyFired = useRef(false);

  useFrame(() => {
    if (!readyFired.current && boundaryRef.current?.current?.userData?.boundaryApi) {
      readyFired.current = true;
      onReady?.();
      const api = boundaryRef.current.current.userData.boundaryApi;
      const anchorsArr = api.getAnchors ? api.getAnchors() : [];
      setAnchors(anchorsArr);
    }
  });

  return (
    <>
      <StudioEnv />
      <Lights />
      <RingDust />
      <OgBoundary
        ref={boundaryRef}
        cameraRef={cameraRef}
        view={view}
        pointer={pointer}
        reduced={reduced}
      />
      <CardLayer anchors={anchors} activeIndex={view.activeIndex} onSelect={view.onSelect} />
      <CameraRig cameraRef={cameraRef} view={view} pointer={pointer} reduced={reduced} />
      <Css2dOverlay />
    </>
  );
}

export default function OgCanvas3D({ view, cameraRef, pointer, reduced, onReady, onError }) {
  return (
    <div className="og-canvas3d" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        camera={{ position: [0, 0, 5], fov: 40, near: 0.1, far: 100 }}
        onCreated={({ gl, scene }) => { gl.setClearColor(0x000000, 0); scene.background = null; }}
      >
        <color attach="background" args={['#05020a']} />
        <Scene
          cameraRef={cameraRef}
          view={view}
          pointer={pointer}
          reduced={reduced}
          onReady={onReady}
          onError={onError}
        />
      </Canvas>
    </div>
  );
}
