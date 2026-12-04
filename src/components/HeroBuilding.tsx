import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";

const GlassBlock = ({ position, size, delay }: { position: [number, number, number]; size: [number, number, number]; delay: number }) => {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.8 + delay) * 0.05;
  });

  return (
    <mesh ref={ref} position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <MeshTransmissionMaterial
        transmission={0.95}
        roughness={0.05}
        thickness={1.5}
        chromaticAberration={0.3}
        anisotropy={0.5}
        color="#bf953f"
        distortion={0.2}
        distortionScale={0.3}
        temporalDistortion={0.1}
        backside
      />
    </mesh>
  );
};

const Building = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.elapsedTime * 0.15;
  });

  const blocks = useMemo(() => [
    // Base platform
    { pos: [0, -0.6, 0] as [number, number, number], size: [3, 0.15, 3] as [number, number, number], delay: 0 },
    // Ground floor - L shape
    { pos: [-0.5, 0.1, -0.3], size: [2, 1.2, 2.2], delay: 0.5 },
    { pos: [0.8, 0.1, 0.6], size: [1.2, 1.2, 1.4], delay: 1 },
    // Second floor
    { pos: [-0.7, 1.4, -0.5], size: [1.6, 1, 1.8], delay: 1.5 },
    { pos: [0.5, 1.4, 0.2], size: [1.4, 1, 1.2], delay: 2 },
    // Top floor - offset
    { pos: [-0.3, 2.5, -0.2], size: [1.2, 0.8, 1.4], delay: 2.5 },
    // Accent cube
    { pos: [0.9, 2.2, 0.6], size: [0.6, 0.5, 0.6], delay: 3 },
  ] as { pos: [number, number, number]; size: [number, number, number]; delay: number }[], []);

  return (
    <group ref={groupRef} position={[0, -0.3, 0]}>
      {blocks.map((b, i) => (
        <GlassBlock key={i} position={b.pos} size={b.size} delay={b.delay} />
      ))}
    </group>
  );
};

const HeroBuilding = () => (
  <Canvas
    gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    camera={{ position: [4, 3, 5], fov: 35 }}
    style={{ background: "transparent" }}
    className="w-full h-[500px]"
  >
    <ambientLight intensity={0.3} />
    <spotLight position={[5, 8, 5]} intensity={1.5} angle={0.4} penumbra={0.8} castShadow color="#fff8e7" />
    <pointLight position={[-3, -1, 2]} intensity={0.8} color="#D4AF37" />
    <pointLight position={[2, 4, -3]} intensity={0.4} color="#6496ff" />
    <Environment preset="city" />
    <Building />
    <OrbitControls
      enableZoom={false}
      enablePan={false}
      autoRotate
      autoRotateSpeed={0.5}
      minPolarAngle={Math.PI / 4}
      maxPolarAngle={Math.PI / 2.2}
    />
  </Canvas>
);

export default HeroBuilding;
