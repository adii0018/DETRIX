import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PALETTE } from '@/styles/tokens';
import { currentStoryValues } from '@/theatre/useTheatreStory';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uProgress;
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    // Distance along the tube/edge [0..1]
    float dist = abs(vUv.x - fract(uProgress));
    
    // Pulse light band
    float pulse = smoothstep(0.2, 0.0, dist);
    
    // Base edge glow
    float baseGlow = 0.25;
    
    vec3 finalColor = uColor * (baseGlow + pulse * uIntensity);
    float alpha = clamp(baseGlow + pulse * 0.8, 0.0, 1.0);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export class CyclePulseMaterial extends THREE.ShaderMaterial {
  constructor(color: string = PALETTE.criticalRed, intensity: number = 3.5) {
    super({
      vertexShader,
      fragmentShader,
      uniforms: {
        uProgress: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uIntensity: { value: intensity },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
  }
}

export interface CyclePulseEdgeProps {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
  speed?: number;
  intensity?: number;
}

export const CyclePulseEdge: React.FC<CyclePulseEdgeProps> = ({
  start,
  end,
  color = PALETTE.criticalRed,
  speed = 1.0,
  intensity = 3.5,
}) => {
  // Create cylinder path between start and end
  const { position, rotation, length } = useMemo(() => {
    const vStart = new THREE.Vector3(...start);
    const vEnd = new THREE.Vector3(...end);
    const midPoint = new THREE.Vector3().addVectors(vStart, vEnd).multiplyScalar(0.5);
    const distance = vStart.distanceTo(vEnd);

    // Compute orientation quaternion
    const orientation = new THREE.Matrix4();
    orientation.lookAt(vStart, vEnd, new THREE.Vector3(0, 1, 0));
    const rot = new THREE.Euler().setFromRotationMatrix(orientation);

    return {
      position: [midPoint.x, midPoint.y, midPoint.z] as [number, number, number],
      rotation: [rot.x, rot.y, rot.z] as [number, number, number],
      length: distance,
    };
  }, [start, end]);

  const material = useMemo(() => new CyclePulseMaterial(color, intensity), [color, intensity]);

  useFrame((state) => {
    if (material.uniforms.uProgress) {
      material.uniforms.uProgress.value = (state.clock.getElapsedTime() * speed) % 1.0;
    }
    if (material.uniforms.uIntensity) {
      const storyPulse = currentStoryValues.cyclePulseIntensity;
      material.uniforms.uIntensity.value = intensity * (0.3 + storyPulse * 1.5);
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Rotated to align with cylinder height (z-axis) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, length, 8, 16, true]} />
        <primitive object={material} attach="material" />
      </mesh>
    </group>
  );
};
