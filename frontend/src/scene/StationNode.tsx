import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelAsset } from './ModelAsset';
import { currentStoryValues } from '@/theatre/useTheatreStory';
import { PALETTE } from '@/styles/tokens';

export interface StationNodeProps {
  index: number;
  modelKey: 'station_01' | 'station_02' | 'station_03' | 'station_04' | 'station_05' | 'station_06';
  position: [number, number, number];
  name: string;
}

export const StationNode: React.FC<StationNodeProps> = ({
  index,
  modelKey,
  position,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const activeStation = currentStoryValues.activeStation;
    // Proximity factor [0..1] representing how active this station is
    const proximity = Math.max(0, 1 - Math.abs(activeStation - index));

    // Gentle rotation
    groupRef.current.rotation.y += delta * (0.3 + proximity * 0.8);

    // Dynamic scale based on active focus
    const targetScale = 0.85 + proximity * 0.35;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 4);

    if (lightRef.current) {
      lightRef.current.intensity = proximity * 4.0;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <React.Suspense fallback={null}>
        <ModelAsset modelKey={modelKey} scale={1} />
      </React.Suspense>
      <pointLight
        ref={lightRef}
        color={PALETTE.neonCyan}
        distance={4}
        decay={2}
        intensity={0}
      />
    </group>
  );
};
