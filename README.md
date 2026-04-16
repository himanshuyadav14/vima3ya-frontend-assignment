# vima3ya-frontend-assignment

Monorepo-style layout with two tasks.

## Task 1 — Multi-section Form (React + Vite)

```bash
cd task-1
npm install
npm run dev
```

## Task 2 — 3D GLB viewer (Three.js + Vite)

```bash
cd task-2
npm install
npm run dev
```

### Regenerate the GLB (optional)

The scene is built in code and exported with:

```bash
cd task-2
npm run export-model
```

Then compress with Draco (already done once for `public/model-draco.glb`):

```bash
npx gltf-pipeline -i public/model.glb -o public/model-draco.glb --draco.compressMeshes
```

See `task-2/NOTES.md` for file sizes and technical notes.
