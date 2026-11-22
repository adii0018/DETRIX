/**
 * DETRIX 3D Models Manifest
 * Authoritative registry of all GLB models, procedural placeholders, and licensing metadata.
 * Scene code imports ONLY from this manifest.
 */

export interface ModelManifestEntry {
  key: string;
  name: string;
  path: string;
  scale: [number, number, number];
  rotation: [number, number, number];
  placeholder: boolean;
  proceduralPlaceholder: boolean;
  proceduralShape: string;
  author: string;
  license: string;
  sourceUrl?: string;
}

export const REQUIRED_MODEL_KEYS = [
  'core',
  'entity_account',
  'entity_device',
  'entity_ip',
  'entity_phone',
  'entity_transaction',
  'station_01',
  'station_02',
  'station_03',
  'station_04',
  'station_05',
  'station_06',
  'shield_lock',
] as const;

export type RequiredModelKey = (typeof REQUIRED_MODEL_KEYS)[number];

export const MODELS_MANIFEST: Record<RequiredModelKey, ModelManifestEntry> = {
  core: {
    key: 'core',
    name: 'Sentinel Core',
    path: '/models/sentinel_core.glb',
    scale: [1, 1, 1],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'sphere',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  entity_account: {
    key: 'entity_account',
    name: 'Account Entity Node',
    path: '/models/entity_account.glb',
    scale: [0.8, 0.8, 0.8],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'rounded-box',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  entity_device: {
    key: 'entity_device',
    name: 'Device Entity Node',
    path: '/models/entity_device.glb',
    scale: [0.75, 0.75, 0.75],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'cylinder',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  entity_ip: {
    key: 'entity_ip',
    name: 'IP Entity Node',
    path: '/models/entity_ip.glb',
    scale: [0.7, 0.7, 0.7],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'sphere',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  entity_phone: {
    key: 'entity_phone',
    name: 'Phone Entity Node',
    path: '/models/entity_phone.glb',
    scale: [0.75, 0.75, 0.75],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'cone',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  entity_transaction: {
    key: 'entity_transaction',
    name: 'Transaction Entity Node',
    path: '/models/entity_transaction.glb',
    scale: [0.7, 0.7, 0.7],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'octahedron',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  station_01: {
    key: 'station_01',
    name: 'Station 01: Alert Beacon',
    path: '/models/station_01.glb',
    scale: [1, 1, 1],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'cylinder',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  station_02: {
    key: 'station_02',
    name: 'Station 02: Agent Node',
    path: '/models/station_02.glb',
    scale: [1, 1, 1],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'cylinder',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  station_03: {
    key: 'station_03',
    name: 'Station 03: Graph Scanner',
    path: '/models/station_03.glb',
    scale: [1, 1, 1],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'cylinder',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  station_04: {
    key: 'station_04',
    name: 'Station 04: Belief Gauge',
    path: '/models/station_04.glb',
    scale: [1, 1, 1],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'cylinder',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  station_05: {
    key: 'station_05',
    name: 'Station 05: Decision Gate',
    path: '/models/station_05.glb',
    scale: [1, 1, 1],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'cylinder',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  station_06: {
    key: 'station_06',
    name: 'Station 06: Feedback Ring',
    path: '/models/station_06.glb',
    scale: [1, 1, 1],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'cylinder',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
  shield_lock: {
    key: 'shield_lock',
    name: 'Resolved Shield Lock',
    path: '/models/shield_lock.glb',
    scale: [1.2, 1.2, 1.2],
    rotation: [0, 0, 0],
    placeholder: false,
    proceduralPlaceholder: true,
    proceduralShape: 'dodecahedron',
    author: 'DETRIX Procedural Generator',
    license: 'Proprietary / Generated',
  },
};
