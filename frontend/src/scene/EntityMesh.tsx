import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { EntityType, ENTITY_TOKENS, RISK_OVERLAYS } from '@/styles/tokens';

export interface EntityMeshProps {
  type: EntityType;
  position: [number, number, number];
  riskState?: 'none' | 'suspicious' | 'cleared';
  scale?: number;
  speed?: number;
  driftRange?: number;
}

export const EntityMesh: React.FC<EntityMeshProps> = ({
  type,
  position,
  riskState = 'none',
  scale = 1,
  speed = 1,
  driftRange = 0.15,
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const config = ENTITY_TOKENS[type];

  // Base and overlay colors
  let activeColor = config.color;
  let emissiveIntensity = 1.2;

  if (riskState === 'suspicious') {
    activeColor = RISK_OVERLAYS.suspicious;
    emissiveIntensity = 2.4;
  } else if (riskState === 'cleared') {
    activeColor = RISK_OVERLAYS.cleared;
    emissiveIntensity = 1.8;
  }

  // Initial random phase for organic floating
  const seed = position[0] * 12.9898 + position[1] * 78.233 + position[2] * 45.164;
  const phase = Math.sin(seed) * 10;

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime() * speed + phase;

    // Organic floating drift
    meshRef.current.position.y = position[1] + Math.sin(t) * driftRange;
    meshRef.current.position.x = position[0] + Math.cos(t * 0.7) * (driftRange * 0.5);

    // Subtle gentle rotations
    meshRef.current.rotation.x += delta * 0.4;
    meshRef.current.rotation.y += delta * 0.5;
  });

  // Render geometry based on entity shape token
  const renderGeometry = () => {
    switch (config.threeShape) {
      case 'rounded-box':
        // Account: Box
        return <boxGeometry args={[0.7, 0.7, 0.7]} />;
      case 'hexagon':
        // Device: 6-sided cylinder prism
        return <cylinderGeometry args={[0.5, 0.5, 0.4, 6]} />;
      case 'sphere':
        // IP: Sphere
        return <sphereGeometry args={[0.45, 24, 24]} />;
      case 'pentagon':
        // Phone: 5-sided cylinder prism
        return <cylinderGeometry args={[0.48, 0.48, 0.35, 5]} />;
      case 'octahedron':
        // Transaction: Diamond octahedron
        return <octahedronGeometry args={[0.55, 0]} />;
      default:
        return <boxGeometry args={[0.5, 0.5, 0.5]} />;
    }
  };

  return (
    <group ref={meshRef} position={position} scale={scale}>
      <mesh>
        {renderGeometry()}
        <meshStandardMaterial
          color={activeColor}
          emissive={activeColor}
          emissiveIntensity={emissiveIntensity}
          toneMapped={false}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Wireframe outer shell for neon tech feel */}
      <mesh scale={1.15}>
        {renderGeometry()}
        <meshBasicMaterial
          wireframe
          color={activeColor}
          transparent
          opacity={0.35}
        />
      </mesh>
    </group>
  );
};
