import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SentinelCore } from './SentinelCore';
import { EntityMesh } from './EntityMesh';
import { InstancedCrowd } from './InstancedCrowd';
import { CyclePulseEdge } from './CyclePulseEdge';
import { ProceduralLights } from './ProceduralLights';
import { StationNode } from './StationNode';
import { ResolvedShield } from './ResolvedShield';
import { usePointerStore } from '@/stores/usePointerStore';
import {
  initTheatreListeners,
  currentStoryValues,
  currentCameraValues,
} from '@/theatre/useTheatreStory';
import { PALETTE } from '@/styles/tokens';

export const StoryScene: React.FC = () => {
  const fogRef = useRef<THREE.Fog>(null);

  // Initialize Theatre.js change listeners
  useEffect(() => {
    const cleanup = initTheatreListeners();
    return () => {
      cleanup();
    };
  }, []);

  // Cinematic Camera Rig driven by Theatre.js splines + pointer parallax
  useFrame((state, delta) => {
    if (document.hidden) return;

    const { x, y } = usePointerStore.getState();

    // 1. Target camera coordinates
    const targetX = currentCameraValues.position.x + x * 0.55;
    const targetY = currentCameraValues.position.y + y * 0.35;
    const targetZ = currentCameraValues.position.z;

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 4, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 4, delta);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 4, delta);

    // 2. Camera target lookAt
    state.camera.lookAt(
      currentCameraValues.target.x,
      currentCameraValues.target.y,
      currentCameraValues.target.z
    );

    // 3. Scene dimming: dynamically adapt fog depth when sceneDim is elevated
    if (fogRef.current) {
      const dim = currentStoryValues.sceneDim;
      fogRef.current.near = THREE.MathUtils.lerp(8, 3, dim);
      fogRef.current.far = THREE.MathUtils.lerp(28, 14, dim);
    }
  });

  return (
    <>
      {/* Background color and dynamic fog for atmospheric depth & scene dimming */}
      <color attach="background" args={[PALETTE.deepSpace]} />
      <fog ref={fogRef} attach="fog" args={[PALETTE.deepSpace, 8, 28]} />

      {/* Procedural lighting & reflections */}
      <ProceduralLights />

      {/* Hero Beat: Sentinel Core (fractures when coreExplode > 0) */}
      <SentinelCore />

      {/* Final CTA Beat: Resolved Shield Lock (snaps in when resolveProgress > 0) */}
      <ResolvedShield />

      {/* Hero / Problem Beat: Orbiting Entity Models */}
      <EntityMesh type="account" position={[-3.2, 1.4, -0.8]} riskState="none" speed={0.8} />
      <EntityMesh type="device" position={[3.4, -1.2, 0.5]} riskState="suspicious" speed={0.9} />
      <EntityMesh type="ip" position={[-2.8, -1.8, 1.2]} riskState="none" speed={0.7} />
      <EntityMesh type="phone" position={[2.6, 2.0, -1.0]} riskState="none" speed={1.1} />
      <EntityMesh type="transaction" position={[0.2, 2.8, 0.8]} riskState="none" speed={1.0} />

      {/* Story Shader: Pulsing risk edge connection */}
      <CyclePulseEdge
        start={[3.4, -1.2, 0.5]}
        end={[-3.2, 1.4, -0.8]}
        color={PALETTE.criticalRed}
        speed={0.8}
        intensity={3.0}
      />

      {/* Workflow Stations 01..06 along spline track */}
      <StationNode index={1} modelKey="station_01" name="Alert Beacon" position={[-2.5, -0.5, -3.0]} />
      <StationNode index={2} modelKey="station_02" name="Agent Node" position={[-1.2, 0.4, -5.5]} />
      <StationNode index={3} modelKey="station_03" name="Graph Scanner" position={[1.5, -0.2, -8.0]} />
      <StationNode index={4} modelKey="station_04" name="Belief Gauge" position={[2.2, 0.5, -10.5]} />
      <StationNode index={5} modelKey="station_05" name="Decision Gate" position={[-0.8, -0.4, -13.0]} />
      <StationNode index={6} modelKey="station_06" name="Feedback Ring" position={[0.5, 0.3, -15.5]} />

      {/* Ambient instanced graph node crowd */}
      <InstancedCrowd />
    </>
  );
};
