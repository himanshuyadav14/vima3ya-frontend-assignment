# Task 1 — Multi-section Form (Formik + scroll-synced sidebar)

Single-page Vite + React app implementing a reusable multi-section form system with:

- **Two-column layout**
  - Left: fixed sidebar with 4 bullets (Section A–D)
  - Right: scrollable container with 4 sections
- **Formik form state**
- Reusable **`<FormField />`** component (`name`, `value`, `placeholder`, `validator`, `errorMessage?`)
- Validation UX
  - No visible errors while typing/focusing
  - Errors only appear after submit
  - After the first submit, errors update live on change
- Auto trigger
  - When all fields are filled + valid → calls `onFormComplete()`
  - Re-triggers on every subsequent valid change
  - Shows a loader/shimmer for 3 seconds
- Scroll behavior
  - Uses `IntersectionObserver`
  - Sidebar bullets highlight **cumulatively** and never un-highlight

## Run locally

```bash
npm install
npm run dev
```

Then open the URL printed in the terminal.

## Build

```bash
npm run build
npm run preview
```

## Vercel deployment (Vite)

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Install command**: `npm install` (default)
- **Environment variables**: none needed for this assignment

Steps:

1. Push this folder to a GitHub repo.
2. In Vercel, click **Add New → Project**, import the repo.
3. Keep the **Framework Preset** as **Vite** (or “Other” is fine).
4. Confirm:
   - Build command: `npm run build`
   - Output directory: `dist`
5. Deploy.
