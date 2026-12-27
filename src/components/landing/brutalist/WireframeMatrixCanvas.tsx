import { Component, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, NormalBlending, ShaderMaterial, Vector2 } from 'three';
import type { ThemeMode } from '../../../types/studio.ts';

const MATRIX_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vElevation;
  uniform float uTime;
  uniform vec2 uCursor;
  uniform vec2 uVelocity;
  uniform float uScroll;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Cursor coordinates mapped to mesh local space (~18 x 11)
    vec2 localCursor = vec2(uCursor.x * 8.5, uCursor.y * 5.0);
    float d = length(pos.xy - localCursor);
    float velMag = clamp(length(uVelocity), 0.0, 2.5);

    // Brutalist spatial shear + wave ridge driven by cursor velocity and scroll depth
    float well = exp(-d * 0.42) * (1.2 + velMag * 1.45);
    float wave = sin(pos.x * 0.65 - uTime * 1.15 + uScroll * 5.5) * 0.38
               + cos(pos.y * 0.85 + uTime * 0.85 - uScroll * 4.0) * 0.32;
    float shear = pos.x * uCursor.y * 0.14 + pos.y * uCursor.x * 0.12;

    pos.z += wave + well + shear - uScroll * 1.4 * abs(pos.x) * 0.12;
    vElevation = pos.z;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const MATRIX_WIRE_FRAGMENT = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;
  varying float vElevation;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform float uDark;

  void main() {
    float ridge = smoothstep(0.15, 1.65, abs(vElevation));
    float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x)
                   * smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
    vec3 col = mix(uBaseColor, uAccentColor, ridge * 0.92);
    float alpha = (mix(0.28, 0.42, uDark) + ridge * 0.56) * edgeFade;
    gl_FragColor = vec4(col, alpha);
  }
`;

const MATRIX_DOTS_FRAGMENT = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;
  varying float vElevation;
  uniform vec3 uAccentColor;
  uniform vec3 uBaseColor;

  void main() {
    float ridge = smoothstep(0.45, 1.75, vElevation);
    float edgeFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    vec3 col = mix(uBaseColor, uAccentColor, ridge);
    gl_FragColor = vec4(col, (0.28 + ridge * 0.72) * edgeFade);
  }
`;

const MATRIX_POINTS_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vElevation;
  uniform float uTime;
  uniform vec2 uCursor;
  uniform vec2 uVelocity;
  uniform float uScroll;

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec2 localCursor = vec2(uCursor.x * 8.5, uCursor.y * 5.0);
    float d = length(pos.xy - localCursor);
    float velMag = clamp(length(uVelocity), 0.0, 2.5);

    float well = exp(-d * 0.42) * (1.2 + velMag * 1.45);
    float wave = sin(pos.x * 0.65 - uTime * 1.15 + uScroll * 5.5) * 0.38
               + cos(pos.y * 0.85 + uTime * 0.85 - uScroll * 4.0) * 0.32;
    float shear = pos.x * uCursor.y * 0.14 + pos.y * uCursor.x * 0.12;

    pos.z += wave + well + shear - uScroll * 1.4 * abs(pos.x) * 0.12;
    vElevation = pos.z;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(2.2 + smoothstep(0.3, 1.8, vElevation) * 3.8, 1.8, 6.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export interface MatrixTelemetry {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scroll: number;
  tiltDeg: number;
  depthZ: number;
}

interface MatrixSceneProps {
  theme: ThemeMode;
  cursorRef: MutableRefObject<{ x: number; y: number }>;
  velocityRef: MutableRefObject<{ x: number; y: number }>;
  scrollRef: MutableRefObject<number>;
  telemetryRef?: MutableRefObject<MatrixTelemetry>;
}

function MatrixScene({
  theme,
  cursorRef,
  velocityRef,
  scrollRef,
  telemetryRef,
}: MatrixSceneProps) {
  const wireMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: MATRIX_VERTEX,
        fragmentShader: MATRIX_WIRE_FRAGMENT,
        wireframe: true,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uCursor: { value: new Vector2(0, 0) },
          uVelocity: { value: new Vector2(0, 0) },
          uScroll: { value: 0 },
          uBaseColor: { value: new Color('#585852') },
          uAccentColor: { value: new Color('#FF4D29') },
          uDark: { value: 1 },
        },
      }),
    [],
  );

  const dotsMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: MATRIX_POINTS_VERTEX,
        fragmentShader: MATRIX_DOTS_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uCursor: { value: new Vector2(0, 0) },
          uVelocity: { value: new Vector2(0, 0) },
          uScroll: { value: 0 },
          uBaseColor: { value: new Color('#8A8A82') },
          uAccentColor: { value: new Color('#FF4D29') },
        },
      }),
    [],
  );

  useEffect(() => {
    if (theme === 'dark') {
      wireMat.uniforms.uBaseColor!.value.set('#5C5C56');
      wireMat.uniforms.uAccentColor!.value.set('#FF4D29');
      wireMat.uniforms.uDark!.value = 1;
      dotsMat.uniforms.uBaseColor!.value.set('#8E8E86');
      dotsMat.uniforms.uAccentColor!.value.set('#FF4D29');
      dotsMat.blending = AdditiveBlending;
    } else {
      wireMat.uniforms.uBaseColor!.value.set('#7A7A72');
      wireMat.uniforms.uAccentColor!.value.set('#C83214');
      wireMat.uniforms.uDark!.value = 0;
      dotsMat.uniforms.uBaseColor!.value.set('#222220');
      dotsMat.uniforms.uAccentColor!.value.set('#C83214');
      dotsMat.blending = NormalBlending;
    }
    dotsMat.needsUpdate = true;
  }, [theme, wireMat, dotsMat]);

  useEffect(() => {
    return () => {
      wireMat.dispose();
      dotsMat.dispose();
    };
  }, [wireMat, dotsMat]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cur = wireMat.uniforms.uCursor!.value as Vector2;
    const vel = wireMat.uniforms.uVelocity!.value as Vector2;

    cur.x += (cursorRef.current.x - cur.x) * 0.1;
    cur.y += (cursorRef.current.y - cur.y) * 0.1;
    vel.x += (velocityRef.current.x - vel.x) * 0.14;
    vel.y += (velocityRef.current.y - vel.y) * 0.14;

    // Gentle decay on stored velocity so matrix settles when cursor stops
    velocityRef.current.x *= 0.92;
    velocityRef.current.y *= 0.92;

    const currentScroll = wireMat.uniforms.uScroll!.value as number;
    const nextScroll = currentScroll + (scrollRef.current - currentScroll) * 0.12;

    wireMat.uniforms.uTime!.value += dt;
    wireMat.uniforms.uScroll!.value = nextScroll;
    dotsMat.uniforms.uTime!.value = wireMat.uniforms.uTime!.value;
    dotsMat.uniforms.uCursor!.value.copy(cur);
    dotsMat.uniforms.uVelocity!.value.copy(vel);
    dotsMat.uniforms.uScroll!.value = nextScroll;

    if (telemetryRef) {
      telemetryRef.current.x = cur.x;
      telemetryRef.current.y = cur.y;
      telemetryRef.current.vx = vel.x;
      telemetryRef.current.vy = vel.y;
      telemetryRef.current.scroll = nextScroll;
      telemetryRef.current.tiltDeg = cur.x * 16 + nextScroll * 18;
      telemetryRef.current.depthZ = -2.4 + nextScroll * 3.8 + Math.min(1.2, Math.hypot(vel.x, vel.y) * 0.6);
    }
  });

  const rotX = -0.58;
  return (
    <group rotation={[rotX, 0, 0]} position={[0, -0.35, -1.2]}>
      <mesh>
        <planeGeometry args={[20, 12.5, 42, 26]} />
        <primitive object={wireMat} attach="material" />
      </mesh>
      <points>
        <planeGeometry args={[20, 12.5, 42, 26]} />
        <primitive object={dotsMat} attach="material" />
      </points>
    </group>
  );
}

class MatrixErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div
          aria-hidden="true"
          className="h-full w-full"
          style={{
            backgroundImage:
              'linear-gradient(var(--br-line) 1px, transparent 1px), linear-gradient(90deg, var(--br-line) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            opacity: 0.45,
          }}
        />
      );
    }
    return this.props.children;
  }
}

interface WireframeMatrixCanvasProps {
  theme: ThemeMode;
  cursorRef: MutableRefObject<{ x: number; y: number }>;
  velocityRef: MutableRefObject<{ x: number; y: number }>;
  scrollRef: MutableRefObject<number>;
  telemetryRef?: MutableRefObject<MatrixTelemetry>;
}

export function WireframeMatrixCanvas({
  theme,
  cursorRef,
  velocityRef,
  scrollRef,
  telemetryRef,
}: WireframeMatrixCanvasProps) {
  const [lost, setLost] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  return (
    <div className="h-full w-full">
      <MatrixErrorBoundary>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.9, 8.6], fov: 46, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            cleanupRef.current?.();
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setLost(true);
            };
            const handleRestored = () => setLost(false);
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener('webglcontextrestored', handleRestored, false);
            cleanupRef.current = () => {
              canvas.removeEventListener('webglcontextlost', handleLost, false);
              canvas.removeEventListener('webglcontextrestored', handleRestored, false);
            };
          }}
        >
          <MatrixScene
            theme={theme}
            cursorRef={cursorRef}
            velocityRef={velocityRef}
            scrollRef={scrollRef}
            telemetryRef={telemetryRef}
          />
        </Canvas>
      </MatrixErrorBoundary>
      {lost && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--br-bg)]/90 text-xs brutalist-mono text-[var(--br-ink-muted)]">
          WEBGL CONTEXT RESET
        </div>
      )}
    </div>
  );
}
