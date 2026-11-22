/**
 * DETRIX 3D Model Generator
 * Generates production-ready binary GLB models using Three.js and GLTFExporter.
 * Output: frontend/public/models/*.glb
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Polyfill FileReader for Node.js GLTFExporter binary export
class FileReader {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    if (this.onloadend) this.onloadend();
  }
}
globalThis.FileReader = FileReader;

import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputDir = path.resolve(__dirname, '../public/models');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Design Token Colors
const PALETTE = {
  deepSpace: 0x080b12,
  surface: 0x111827,
  neonCyan: 0x00e5ff,
  electricViolet: 0x8b5cf6,
  softBlue: 0x60a5fa,
  teal: 0x2dd4bf,
  slate: 0xe2e8f0,
  criticalRed: 0xef4444,
  successGreen: 0x34d399,
  warningAmber: 0xfbbf24,
};

const exporter = new GLTFExporter();

function exportGlb(name, scene) {
  return new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (gltf) => {
        const filePath = path.join(outputDir, `${name}.glb`);
        fs.writeFileSync(filePath, Buffer.from(gltf));
        console.log(`Generated: ${name}.glb (${gltf.byteLength} bytes)`);
        resolve(filePath);
      },
      (error) => {
        console.error(`Error generating ${name}:`, error);
        reject(error);
      },
      { binary: true }
    );
  });
}

// 1. Sentinel Core
function createSentinelCore() {
  const scene = new THREE.Scene();
  scene.name = 'SentinelCoreScene';

  // Outer crystal shell
  const outerGeo = new THREE.SphereGeometry(1.0, 32, 32);
  const outerMat = new THREE.MeshStandardMaterial({
    color: PALETTE.neonCyan,
    roughness: 0.1,
    metalness: 0.9,
    transparent: true,
    opacity: 0.85,
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.name = 'OuterCrystalShell';
  scene.add(outerMesh);

  // Inner wireframe icosahedron
  const innerGeo = new THREE.IcosahedronGeometry(0.65, 1);
  const innerMat = new THREE.MeshStandardMaterial({
    color: PALETTE.electricViolet,
    wireframe: true,
    roughness: 0.3,
    metalness: 0.8,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.name = 'InnerWireframeNetwork';
  scene.add(innerMesh);

  // Nucleus
  const nucleusGeo = new THREE.SphereGeometry(0.28, 16, 16);
  const nucleusMat = new THREE.MeshStandardMaterial({
    color: PALETTE.neonCyan,
    emissive: PALETTE.neonCyan,
    emissiveIntensity: 2.0,
    roughness: 0.2,
    metalness: 0.5,
  });
  const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat);
  nucleusMesh.name = 'PulsatingNucleus';
  scene.add(nucleusMesh);

  return scene;
}

// 2. Entity: Account
function createEntityAccount() {
  const scene = new THREE.Scene();
  const geo = new THREE.BoxGeometry(0.75, 0.75, 0.75);
  const mat = new THREE.MeshStandardMaterial({
    color: PALETTE.neonCyan,
    emissive: PALETTE.neonCyan,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.8,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'AccountNode';
  scene.add(mesh);
  return scene;
}

// 3. Entity: Device
function createEntityDevice() {
  const scene = new THREE.Scene();
  const geo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 6);
  const mat = new THREE.MeshStandardMaterial({
    color: PALETTE.electricViolet,
    emissive: PALETTE.electricViolet,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.8,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'DeviceNode';
  scene.add(mesh);
  return scene;
}

// 4. Entity: IP
function createEntityIP() {
  const scene = new THREE.Scene();
  const geo = new THREE.SphereGeometry(0.48, 24, 24);
  const mat = new THREE.MeshStandardMaterial({
    color: PALETTE.softBlue,
    emissive: PALETTE.softBlue,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.8,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'IPNode';
  scene.add(mesh);
  return scene;
}

// 5. Entity: Phone
function createEntityPhone() {
  const scene = new THREE.Scene();
  const geo = new THREE.CylinderGeometry(0.48, 0.48, 0.35, 5);
  const mat = new THREE.MeshStandardMaterial({
    color: PALETTE.teal,
    emissive: PALETTE.teal,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.8,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'PhoneNode';
  scene.add(mesh);
  return scene;
}

// 6. Entity: Transaction
function createEntityTransaction() {
  const scene = new THREE.Scene();
  const geo = new THREE.OctahedronGeometry(0.55, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: PALETTE.slate,
    emissive: PALETTE.slate,
    emissiveIntensity: 0.6,
    roughness: 0.3,
    metalness: 0.7,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'TransactionNode';
  scene.add(mesh);
  return scene;
}

// Stations 01..06
function createStation(stationIndex, name, primaryColor) {
  const scene = new THREE.Scene();
  scene.name = `${name}Scene`;

  // Base platform
  const baseGeo = new THREE.CylinderGeometry(0.8, 0.9, 0.2, 16);
  const baseMat = new THREE.MeshStandardMaterial({
    color: PALETTE.surface,
    roughness: 0.4,
    metalness: 0.8,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -0.4;
  scene.add(baseMesh);

  // Station core column
  const coreGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.8, 8);
  const coreMat = new THREE.MeshStandardMaterial({
    color: primaryColor,
    emissive: primaryColor,
    emissiveIntensity: 1.2,
    roughness: 0.2,
    metalness: 0.9,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  scene.add(coreMesh);

  // Floating station ring
  const ringGeo = new THREE.TorusGeometry(0.65, 0.04, 8, 24);
  const ringMat = new THREE.MeshStandardMaterial({
    color: primaryColor,
    wireframe: true,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.15;
  scene.add(ringMesh);

  return scene;
}

// 13. Resolved Shield Lock
function createShieldLock() {
  const scene = new THREE.Scene();
  scene.name = 'ShieldLockScene';

  // Dodecahedron core
  const coreGeo = new THREE.DodecahedronGeometry(0.7, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: PALETTE.successGreen,
    emissive: PALETTE.successGreen,
    emissiveIntensity: 1.5,
    roughness: 0.15,
    metalness: 0.85,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  scene.add(coreMesh);

  // Outer lock ring
  const lockRingGeo = new THREE.TorusGeometry(1.1, 0.06, 16, 32);
  const lockRingMat = new THREE.MeshStandardMaterial({
    color: PALETTE.neonCyan,
    emissive: PALETTE.neonCyan,
    emissiveIntensity: 1.0,
    roughness: 0.2,
    metalness: 0.9,
  });
  const lockRingMesh = new THREE.Mesh(lockRingGeo, lockRingMat);
  scene.add(lockRingMesh);

  return scene;
}

// Run generation pipeline
async function main() {
  console.log('Generating DETRIX 3D Models in GLB format...');
  await exportGlb('sentinel_core', createSentinelCore());
  await exportGlb('entity_account', createEntityAccount());
  await exportGlb('entity_device', createEntityDevice());
  await exportGlb('entity_ip', createEntityIP());
  await exportGlb('entity_phone', createEntityPhone());
  await exportGlb('entity_transaction', createEntityTransaction());

  const stations = [
    { id: 'station_01', name: 'AlertBeacon', color: PALETTE.warningAmber },
    { id: 'station_02', name: 'AgentNode', color: PALETTE.neonCyan },
    { id: 'station_03', name: 'GraphScanner', color: PALETTE.electricViolet },
    { id: 'station_04', name: 'BeliefGauge', color: PALETTE.softBlue },
    { id: 'station_05', name: 'DecisionGate', color: PALETTE.criticalRed },
    { id: 'station_06', name: 'FeedbackRing', color: PALETTE.successGreen },
  ];

  for (const s of stations) {
    await exportGlb(s.id, createStation(s.id, s.name, s.color));
  }

  await exportGlb('shield_lock', createShieldLock());
  console.log('All 13 models successfully generated!');
}

main().catch((err) => {
  console.error('Model generation failed:', err);
  process.exit(1);
});
