import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { Component, type ReactNode, useMemo, useRef } from "react";
import * as THREE from "three";
import { useOnScreen } from "../../hooks/useOnScreen.ts";

interface OrbitalProps {
  pointer: { x: number; y: number };
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function OrbitalScene({ pointer }: OrbitalProps) {
  const rootRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const particlePositions = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.6 + (i % 4) * 0.42;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return positions;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.14;
      coreRef.current.rotation.x += dt * 0.08;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= dt * 0.12;
    }
    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        pointer.x * 0.22,
        0.04,
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -pointer.y * 0.14,
        0.04,
      );
    }
  });

  return (
    <group ref={rootRef}>
      {/* Central wireframe geometric polyhedron */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.38, 1]} />
        <meshBasicMaterial color="#F2F4F1" wireframe transparent opacity={0.22} />
      </mesh>

      {/* Inner structural core in Sunshine Yellow */}
      <mesh>
        <octahedronGeometry args={[0.72, 0]} />
        <meshBasicMaterial color="#FFC928" wireframe transparent opacity={0.34} />
      </mesh>

      {/* Orbital Ring 1 */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[2.18, 0.008, 12, 96]} />
        <meshBasicMaterial color="#F2F4F1" transparent opacity={0.24} />
      </mesh>

      {/* Orbital Ring 2 */}
      <mesh ref={ring2Ref} rotation={[-Math.PI / 4, -0.5, 0.3]}>
        <torusGeometry args={[2.68, 0.008, 12, 96]} />
        <meshBasicMaterial color="#FFC928" transparent opacity={0.38} />
      </mesh>

      {/* Subtle Orbital Node Constellation */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.036} color="#F2F4F1" transparent opacity={0.5} sizeAttenuation />
      </points>
    </group>
  );
}

function OrbitalSvgFallback() {
  return (
    <svg
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[540px] opacity-40"
    >
      <circle cx="300" cy="300" r="190" stroke="#F2F4F1" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="6 6" />
      <ellipse
        cx="300"
        cy="300"
        rx="240"
        ry="92"
        transform="rotate(-24 300 300)"
        stroke="#FFC928"
        strokeWidth="1.2"
      />
      <ellipse
        cx="300"
        cy="300"
        rx="220"
        ry="84"
        transform="rotate(28 300 300)"
        stroke="#F2F4F1"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
      <polygon
        points="300,190 395,245 395,355 300,410 205,355 205,245"
        stroke="#F2F4F1"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <circle cx="496" cy="212" r="4" fill="#FFC928" />
      <circle cx="114" cy="384" r="3.5" fill="#F2F4F1" />
    </svg>
  );
}

export function HeroOrbitalCanvas({ pointer }: OrbitalProps) {
  const reduced = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(wrapperRef);

  if (reduced) {
    return (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <OrbitalSvgFallback />
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <WebGLErrorBoundary
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <OrbitalSvgFallback />
          </div>
        }
      >
        <Canvas
          frameloop={onScreen ? "always" : "never"}
          camera={{ position: [0, 0, 6.2], fov: 44 }}
          dpr={[1, 1.5]}
          style={{ width: "100%", height: "100%" }}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          className="h-full w-full opacity-80"
        >
          <OrbitalScene pointer={pointer} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
