# DETRIX Font, Model, Shader & Library Credits & Licenses

This document tracks all third-party fonts, 3D models, shaders, and open-source libraries used in DETRIX, adhering to all open-source licensing and commercial attribution obligations.

---

## 1. Typography

### Satoshi Variable (`/public/fonts/satoshi/Satoshi-Variable.woff2`)
- **Designer**: Deni Anggara
- **Publisher**: Indian Type Foundry / Fontshare
- **License**: Fontshare Free Font License
- **Usage**: Navigation links, buttons, uppercase labels, and interactive wordmarks.
- **Axes**: Variable Weight (300 to 900).
- **Terms**: Free for personal and commercial use on the web...

### Bricolage Grotesque Variable (`@fontsource-variable/bricolage-grotesque`)
- **Designer**: Mathieu Triay
- **License**: SIL Open Font License (OFL-1.1)
- **Usage**: Display headings, hero title, and cinematic section anchors.
- **Axes**: Weight (200-800), Width (75-100), Optical Size (12-96).

### Space Grotesk Variable (`@fontsource-variable/space-grotesk`)
- **Designer**: Florian Karsten
- **License**: SIL Open Font License (OFL-1.1)
- **Usage**: Technical subheadings, station tags, and section kickers.
- **Axes**: Weight (300-700).

### Geist & Geist Mono Variable (`/public/fonts/geist/` & `geist`)
- **Designer**: Vercel & Basement Studio
- **License**: SIL Open Font License (OFL-1.1)
- **Usage**: Geist for body prose and tables; Geist Mono for entity IDs, hash chains, timestamps, and scramble text.
- **Axes**: Weight (100-900).

---

## 2. 3D Models, Shaders & WebGL Assets

Binary GLTF/GLB models generated via `scripts/generate-models.mjs` and registered in `src/scene/models.manifest.ts`:
- **Sentinel Core (`sentinel_core.glb`)**: Procedural crystal icosahedron housing an inner pulsing lattice network with custom specular transmission material.
- **Entity Models (`entity_account.glb`, `entity_device.glb`, `entity_ip.glb`, `entity_phone.glb`, `entity_transaction.glb`)**: Custom 3D geometries corresponding to the 5 DETRIX topological tokens (rounded-box, hexagon, sphere, pentagon, octahedron).
- **Workflow Stations (`station_01.glb` through `station_06.glb`)**: Architectural milestone beacons illuminated along the camera spline tunnel.
- **Shield Lock (`shield_lock.glb`)**: Cinematic resolution emblem snapped in the final CTA sequence.
- **Postprocessing Shaders**: Bloom, Depth of Field, Chromatic Aberration, Noise, Vignette, Tone Mapping, and SMAA via `@react-three/postprocessing`.

---

## 3. Creative & Forensic Core Libraries

- **Three.js & @react-three/fiber (v9)**: MIT License. High-performance WebGL scene graph.
- **@react-three/drei & @react-three/postprocessing**: MIT License. Procedural lighting, float mechanics, and GLTF asset loaders.
- **Theatre.js (@theatre/core)**: Apache 2.0 License. Cinematic camera trajectory and scroll timeline orchestration.
- **GSAP (GreenSock)**: GreenSock Free Commercial License. ScrollTrigger, SplitText, and ScrambleTextPlugin kinetic typography.
- **Split-Type**: MIT License. Heading and paragraph text segmentation.
- **Splitting.js**: MIT License. Navigation links and interactive wordmark character splitting.
- **Lenis**: MIT License. Smooth scrolling engine for cinematic public routes.
- **Motion (`motion/react`)**: MIT License. DOM UI component transitions, layout morphing, and drawer animations.
- **Cytoscape.js**: MIT License. Interactive multi-hop graph forensics, cycle detection, and high-res PNG export.
- **React Resizable Panels**: MIT License. Split-pane investigator console workspace.
- **Lucide React**: ISC License. Modern, accessible UI iconography.

---

## 4. Backend & Deterministic Engine

- **FastAPI**: MIT License. Modern, asynchronous Python REST & SSE web framework.
- **TigerGraph GSQL**: Distributed graph database query engine for deep multi-hop pattern detection.
- **ChromaDB**: Apache 2.0 License. Semantic vector embeddings for regulatory policy retrieval (RAG).
- **Zod**: MIT License. End-to-end type safety and runtime schema validation for API payloads and graph data.
