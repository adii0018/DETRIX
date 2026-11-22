import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useQualityStore } from '@/stores/useQualityStore';
import { ENTITY_TOKENS, PALETTE } from '@/styles/tokens';

const dummyMatrix = new THREE.Matrix4();
const dummyPosition = new THREE.Vector3();
const dummyRotation = new THREE.Euler();
const dummyQuaternion = new THREE.Quaternion();
const dummyScale = new THREE.Vector3();
const dummyColor = new THREE.Color();

const ENTITY_COLORS = [
  new THREE.Color(ENTITY_TOKENS.account.color),
  new THREE.Color(ENTITY_TOKENS.device.color),
  new THREE.Color(ENTITY_TOKENS.ip.color),
  new THREE.Color(ENTITY_TOKENS.phone.color),
  new THREE.Color(ENTITY_TOKENS.transaction.color),
];

export const InstancedCrowd: React.FC = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tier = useQualityStore((s) => s.tier);

  // Set node count based on tier
  const count = useMemo(() => {
    switch (tier) {
      case 'high':
        return 180;
      case 'medium':
        return 90;
      case 'low':
        return 40;
      case 'static':
      default:
        return 0;
    }
  }, [tier]);

  // Seed node positions and orbital trajectories
  const nodeData = useMemo(() => {
    const data = [];
    for (let i = 0; i < 200; i++) {
      const radius = 3.5 + Math.random() * 8.0;
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 6.0;
      const speed = (0.05 + Math.random() * 0.1) * (Math.random() > 0.5 ? 1 : -1);
      const colorIndex = i % ENTITY_COLORS.length;

      data.push({
        radius,
        angle,
        y,
        speed,
        scale: 0.1 + Math.random() * 0.15,
        color: ENTITY_COLORS[colorIndex] || new THREE.Color(PALETTE.neonCyan),
      });
    }
    return data;
  }, []);

  // Initialize colors
  useEffect(() => {
    if (!meshRef.current || count === 0) return;
    for (let i = 0; i < count; i++) {
      const node = nodeData[i];
      if (node) {
        dummyColor.copy(node.color);
        meshRef.current.setColorAt(i, dummyColor);
      }
    }
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [count, nodeData]);

  // Update instance matrices per frame without allocation
  useFrame((state) => {
    if (!meshRef.current || count === 0) return;
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const node = nodeData[i];
      if (!node) continue;

      const currentAngle = node.angle + time * node.speed;
      dummyPosition.set(
        Math.cos(currentAngle) * node.radius,
        node.y + Math.sin(time + i) * 0.2,
        Math.sin(currentAngle) * node.radius
      );

      dummyRotation.set(time * 0.2 + i, time * 0.3 + i, 0);
      dummyQuaternion.setFromEuler(dummyRotation);
      dummyScale.setScalar(node.scale);

      dummyMatrix.compose(dummyPosition, dummyQuaternion, dummyScale);
      meshRef.current.setMatrixAt(i, dummyMatrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[0.5, 0]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
};
