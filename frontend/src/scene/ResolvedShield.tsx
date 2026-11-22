import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelAsset } from './ModelAsset';
import { currentStoryValues } from '@/theatre/useTheatreStory';
import { PALETTE } from '@/styles/tokens';

export const ResolvedShield: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const { resolveProgress } = currentStoryValues;

    if (resolveProgress <= 0.01) {
      groupRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;

    // Snap & spring scale
    const targetScale = resolveProgress * 1.3;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 6);

    // Lock rotation snapping into place
    groupRef.current.rotation.z = (1.0 - resolveProgress) * Math.PI;
    groupRef.current.rotation.y += delta * 0.4;

    if (lightRef.current) {
      lightRef.current.intensity = resolveProgress * 5.0;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} visible={false}>
      <React.Suspense fallback={null}>
        <ModelAsset modelKey="shield_lock" scale={1.2} />
      </React.Suspense>
      <pointLight
        ref={lightRef}
        color={PALETTE.successGreen}
        distance={6}
        decay={2}
        intensity={0}
      />
    </group>
  );
};
