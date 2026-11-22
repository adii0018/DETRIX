import React from 'react';
import * as THREE from 'three';
import {
  EffectComposer,
  Bloom,
  Vignette,
  ChromaticAberration,
  Noise,
  SMAA,
  ToneMapping,
} from '@react-three/postprocessing';
import { useQualityStore } from '@/stores/useQualityStore';

export const PostprocessingStack: React.FC = () => {
  const tier = useQualityStore((s) => s.tier);

  // Low or static tiers bypass postprocessing entirely to maintain 60fps on low-end hardware
  if (tier === 'low' || tier === 'static') {
    return null;
  }

  if (tier === 'medium') {
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom
          mipmapBlur
          luminanceThreshold={1.0}
          luminanceSmoothing={0.3}
          intensity={1.0}
        />
        <Vignette eskil={false} offset={0.15} darkness={0.65} />
        <ToneMapping />
      </EffectComposer>
    );
  }

  // High tier: full cinematic stack
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.95}
        luminanceSmoothing={0.25}
        intensity={1.6}
      />
      <ChromaticAberration
        offset={new THREE.Vector2(0.0008, 0.0008)}
        radialModulation={true}
        modulationOffset={0.3}
      />
      <Noise opacity={0.025} />
      <Vignette eskil={false} offset={0.2} darkness={0.75} />
      <SMAA />
      <ToneMapping />
    </EffectComposer>
  );
};
