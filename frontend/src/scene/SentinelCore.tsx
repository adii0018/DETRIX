import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { usePointerStore } from '@/stores/usePointerStore';
import { useQualityStore } from '@/stores/useQualityStore';
import { PALETTE } from '@/styles/tokens';
import { currentStoryValues } from '@/theatre/useTheatreStory';

export const SentinelCore: React.FC = () => {
  const outerOrbRef = useRef<THREE.Mesh>(null);
  const innerGraphRef = useRef<THREE.Group>(null);
  const nucleusRef = useRef<THREE.Mesh>(null);

  const tier = useQualityStore((s) => s.tier);

  useFrame((_, delta) => {
    // 1. Read pointer smoothly without React re-render
    const { x, y } = usePointerStore.getState();
    const { coreExplode, resolveProgress } = currentStoryValues;

    // 2. Continuous idle rotations + pointer tilt
    if (outerOrbRef.current) {
      outerOrbRef.current.rotation.y += delta * (0.2 + coreExplode * 0.8);
      outerOrbRef.current.rotation.x = THREE.MathUtils.damp(
        outerOrbRef.current.rotation.x,
        y * 0.35,
        4,
        delta
      );
      outerOrbRef.current.rotation.z = THREE.MathUtils.damp(
        outerOrbRef.current.rotation.z,
        -x * 0.35,
        4,
        delta
      );

      // Fracture expansion & resolution collapse
      const scaleMultiplier = Math.max(0.001, (1.0 + coreExplode * 0.45) * (1.0 - resolveProgress));
      outerOrbRef.current.scale.set(scaleMultiplier, scaleMultiplier, scaleMultiplier);
    }

    if (innerGraphRef.current) {
      innerGraphRef.current.rotation.x -= delta * (0.3 + coreExplode * 0.6);
      innerGraphRef.current.rotation.y += delta * (0.4 + coreExplode * 1.0);

      const innerScale = Math.max(0.001, (1.0 + coreExplode * 0.6) * (1.0 - resolveProgress));
      innerGraphRef.current.scale.set(innerScale, innerScale, innerScale);
    }

    // 3. Nucleus pulsating scale
    if (nucleusRef.current) {
      const basePulse = 0.45 + Math.sin(Date.now() * 0.003) * 0.04;
      const nucleusScale = Math.max(0.001, (basePulse + coreExplode * 0.3) * (1.0 - resolveProgress));
      nucleusRef.current.scale.set(nucleusScale, nucleusScale, nucleusScale);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Outer Crystal Glass Orb */}
      <mesh ref={outerOrbRef}>
        <sphereGeometry args={[1.5, 48, 48]} />
        {tier === 'high' ? (
          <MeshTransmissionMaterial
            backside={false}
            samples={4}
            resolution={384}
            transmission={0.94}
            roughness={0.12}
            thickness={1.2}
            ior={1.48}
            chromaticAberration={0.06}
            anisotropy={0.1}
            distortion={0.15}
            distortionScale={0.3}
            color={PALETTE.neonCyan}
          />
        ) : (
          /* Medium / Low Tier: Cheap dielectric Fresnel fallback (no transmission buffer) */
          <meshPhysicalMaterial
            roughness={0.1}
            metalness={0.1}
            transmission={0.6}
            transparent={true}
            opacity={0.6}
            color={PALETTE.neonCyan}
            emissive={PALETTE.neonCyan}
            emissiveIntensity={0.2}
          />
        )}
      </mesh>

      {/* Inner Glowing Graph Network */}
      <group ref={innerGraphRef}>
        {/* Polyhedral geometric scaffold */}
        <mesh>
          <icosahedronGeometry args={[0.9, 1]} />
          <meshStandardMaterial
            wireframe
            color={PALETTE.neonCyan}
            emissive={PALETTE.neonCyan}
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>

        <mesh>
          <dodecahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial
            wireframe
            color={PALETTE.electricViolet}
            emissive={PALETTE.electricViolet}
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Glowing Pulsating Nucleus */}
      <mesh ref={nucleusRef}>
        <octahedronGeometry args={[0.5, 2]} />
        <meshBasicMaterial
          color={PALETTE.neonCyan}
          toneMapped={false}
        />
        <pointLight
          color={PALETTE.neonCyan}
          intensity={tier === 'high' ? 4 : 2}
          distance={5}
          decay={2}
        />
      </mesh>
    </group>
  );
};
