# Task 2 — Notes (3D viewer + GLB)

## GLB file sizes (original vs Draco-compressed)

Measured on disk after export + `gltf-pipeline`:

- **Before (exported `model.glb`)**: **64,008 bytes** (~62.5 KB)
- **After (`model-draco.glb`, `--draco.compressMeshes`)**: **11,432 bytes** (~11.2 KB)

So roughly **~5.6× smaller** for this geometry, which reduces download time and decode work on the client.

## What lazy-loading Three.js prevents (and why it matters)

The viewer entry (`src/main.ts`) uses **dynamic `import()`** for:

- `three` (core library)
- `GLTFLoader`, `DRACOLoader`, `OrbitControls`

**What this avoids:**

- The **first paint / first JS parse** is not blocked by the full Three.js bundle (~hundreds of KB gzipped). The browser can render the HTML shell and loading UI immediately.
- Heavy WebGL-related code is loaded **only when `init()` runs**, after the page is interactive enough to show “Loading model…”.

**Why it matters:** On slower connections or devices, blocking the main thread with a large synchronous script delays Time-to-Interactive and makes the first screen feel frozen.

## What breaks if you skip `dispose()` in a long-running session

If the user keeps the tab open for a long time, navigates away in SPA, or repeatedly reloads during development **without** disposing:

- **GPU memory** (WebGL buffers, textures) can **accumulate** because the browser does not automatically free every GPU resource when you remove a mesh from the scene.
- You risk **WebGL context loss**, **tab slowdown**, or **out-of-memory** on the GPU.
- In dev **HMR**, creating new `WebGLRenderer` / scenes without disposing old ones can leak even faster.

This project disposes **geometries/materials** on traverse, `dracoLoader.dispose()`, `controls.dispose()`, and `renderer.dispose()` on `beforeunload` (see `src/main.ts`).
