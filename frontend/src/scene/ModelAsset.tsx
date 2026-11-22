import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { MODELS_MANIFEST, RequiredModelKey } from './models.manifest';

export interface ModelAssetProps {
  modelKey: RequiredModelKey;
  scale?: [number, number, number] | number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  visible?: boolean;
}

export const ModelAsset: React.FC<ModelAssetProps> = ({
  modelKey,
  scale,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  visible = true,
}) => {
  const modelDef = MODELS_MANIFEST[modelKey];
  const gltf = useGLTF(modelDef?.path || '');

  // Clone GLTF scene to prevent shared mutation across instances
  const clonedScene = useMemo(() => {
    return gltf.scene.clone(true);
  }, [gltf.scene]);

  // Compute final scale
  const finalScale = useMemo<[number, number, number]>(() => {
    const baseScale: [number, number, number] = modelDef?.scale || [1, 1, 1];
    if (typeof scale === 'number') {
      return [
        baseScale[0] * scale,
        baseScale[1] * scale,
        baseScale[2] * scale,
      ];
    }
    if (Array.isArray(scale)) {
      return scale;
    }
    return baseScale;
  }, [scale, modelDef]);

  if (!visible || !modelDef) return null;

  return (
    <primitive
      object={clonedScene}
      position={position}
      rotation={rotation}
      scale={finalScale}
    />
  );
};

// Preload high-priority models
if (typeof window !== 'undefined') {
  const coreDef = MODELS_MANIFEST.core;
  const accountDef = MODELS_MANIFEST.entity_account;
  const deviceDef = MODELS_MANIFEST.entity_device;
  const ipDef = MODELS_MANIFEST.entity_ip;
  const shieldDef = MODELS_MANIFEST.shield_lock;

  if (coreDef) useGLTF.preload(coreDef.path);
  if (accountDef) useGLTF.preload(accountDef.path);
  if (deviceDef) useGLTF.preload(deviceDef.path);
  if (ipDef) useGLTF.preload(ipDef.path);
  if (shieldDef) useGLTF.preload(shieldDef.path);
}
