import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { PALETTE } from '@/styles/tokens';
import { useQualityStore } from '@/stores/useQualityStore';

export const ProceduralLights: React.FC = () => {
  const tier = useQualityStore((s) => s.tier);

  return (
    <>
      {/* Base ambient illumination */}
      <ambientLight intensity={0.4} color={PALETTE.deepSpace} />

      {/* Directional Key Light (Electric Violet tinted) */}
      <directionalLight
        position={[6, 8, 5]}
        intensity={1.2}
        color={PALETTE.electricViolet}
      />

      {/* Rim / Accent Light (Neon Cyan) */}
      <pointLight
        position={[-6, -4, -4]}
        intensity={2.0}
        color={PALETTE.neonCyan}
        distance={20}
        decay={2}
      />

      {/* Fill Light (Soft Magenta) */}
      <pointLight
        position={[4, -5, 4]}
        intensity={0.8}
        color={PALETTE.magenta}
        distance={15}
        decay={2}
      />

      {/* Procedural Studio Environment Reflection Map (NO CDN FETCHING) */}
      {tier === 'high' && (
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 4, -0.3, 0]}>
            <Lightformer
              form="rect"
              intensity={4}
              color={PALETTE.neonCyan}
              scale={[10, 5, 1]}
              position={[-5, 5, -5]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={3}
              color={PALETTE.electricViolet}
              scale={8}
              position={[5, 4, 3]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="circle"
              intensity={2}
              color="#ffffff"
              scale={3}
              position={[0, 8, 0]}
              target={[0, 0, 0]}
            />
          </group>
        </Environment>
      )}
    </>
  );
};
