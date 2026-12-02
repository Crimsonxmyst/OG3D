import { Component, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import OgMark from './OgMark';
import CameraRig from './CameraRig';
import { OG } from './constants';

/**
 * Baked studio reflections so the metallic purple-to-cyan OG reads cleanly.
 */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.45} color="#7668c4" />
      <directionalLight position={[1800, 3200, 4200]} intensity={2.4} color="#f5f8ff" />
      <directionalLight position={[-3500, 1200, 2600]} intensity={1.7} color="#8f54d8" />
      <directionalLight position={[4800, -900, 2800]} intensity={1.85} color="#00aeff" />
      <directionalLight position={[-1200, -2400, 2200]} intensity={1.0} color="#623595" />
    </>
  );
}

/**
 * Renders the CSS3DObjects mounted onto the spinning O ring in exact lockstep
 * with the WebGL camera and scene graph.
 */
function Css3dOverlay() {
  const { gl, size } = useThree();
  const rendererRef = useRef(null);

  useEffect(() => {
    const parent = gl.domElement.parentElement;
    if (!parent) return undefined;

    const r = new CSS3DRenderer();
    r.domElement.className = 'og-css3d';
    r.domElement.style.position = 'absolute';
    r.domElement.style.inset = '0';
    r.domElement.style.pointerEvents = 'none';
    r.domElement.style.zIndex = '2';

    // Ensure wrapper layers pass clicks through to WebGL while CSS3D cards keep pointer-events: auto
    const viewEl = r.domElement.firstElementChild;
    if (viewEl) {
      viewEl.style.pointerEvents = 'none';
      if (viewEl.firstElementChild) {
        viewEl.firstElementChild.style.pointerEvents = 'none';
      }
    }

    parent.appendChild(r.domElement);
    rendererRef.current = r;

    return () => {
      r.domElement.remove();
      rendererRef.current = null;
    };
  }, [gl]);

  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.setSize(size.width, size.height);
    }
  }, [size.width, size.height]);

  useFrame((state) => {
    if (!rendererRef.current) return;
    state.scene.updateMatrixWorld();
    state.camera.updateMatrixWorld();
    rendererRef.current.render(state.scene, state.camera);
  });

  return null;
}

class CanvasBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('[OG] WebGL scene failed:', error);
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Notify the HTML shell once the scene has actually painted a frame. */
function SceneReady({ onReady }) {
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    onReady?.();
  });
  return null;
}

export default function OgCanvas({
  view,
  markRef,
  cameraRef,
  pointer,
  reduced,
  cardHosts,
  onSelectO,
  onReady,
  onError,
}) {
  return (
    <div className="og-canvas">
      <CanvasBoundary onError={onError}>
        <Canvas
          dpr={[1, 1.75]}
          gl={{
            antialias: true,
            alpha: true,
            stencil: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          camera={{
            position: [OG.markCenterX, 0, 7600],
            fov: OG.fov,
            near: 20,
            far: 45000,
          }}
          onCreated={({ gl, scene }) => {
            gl.setClearColor(0x000000, 0);
            scene.background = null;
          }}
        >
          <StudioEnvironment />
          <Lights />
          <OgMark
            markRef={markRef}
            view={view}
            reduced={reduced}
            pointer={pointer}
            cardHosts={cardHosts}
            onSelectO={onSelectO}
          />
          <CameraRig
            view={view}
            cameraRef={cameraRef}
            pointer={pointer}
            reduced={reduced}
          />
          <Css3dOverlay />
          <SceneReady onReady={onReady} />
        </Canvas>
      </CanvasBoundary>
    </div>
  );
}
