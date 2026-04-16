import './style.css'

/**
 * Lazy-load Three and loaders so the initial HTML/JS bundle stays small.
 * DRACOLoader decoder path must match the Draco version used at export time.
 */
async function init() {
  const loadingEl = document.getElementById('loading')
  const canvas = document.getElementById('c') as HTMLCanvasElement | null
  if (!canvas || !loadingEl) return

  const THREE = await import('three')
  const [{ GLTFLoader }, { DRACOLoader }, { OrbitControls }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/loaders/DRACOLoader.js'),
    import('three/addons/controls/OrbitControls.js'),
  ])

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0b0c10)

  const camera = new THREE.PerspectiveCamera(
    50,
    canvas.clientWidth / Math.max(canvas.clientHeight, 1),
    0.1,
    100,
  )
  camera.position.set(1.8, 1.4, 2.8)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(canvas.clientWidth, canvas.clientHeight)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping

  const ambient = new THREE.AmbientLight(0xffffff, 0.55)
  scene.add(ambient)
  const dir = new THREE.DirectionalLight(0xffffff, 1.1)
  dir.position.set(3, 5, 4)
  scene.add(dir)

  const dracoLoader = new DRACOLoader()
  dracoLoader.setDecoderPath(
    'https://www.gstatic.com/draco/versioned/decoders/1.5.6/',
  )

  const loader = new GLTFLoader()
  loader.setDRACOLoader(dracoLoader)

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.target.set(0, 0.35, 0)

  const start = performance.now()
  const gltf = await loader.loadAsync('/model-draco.glb')
  const elapsed = performance.now() - start
  console.log(`Model loaded in ${elapsed.toFixed(2)}ms`)

  scene.add(gltf.scene)

  const box = new THREE.Box3().setFromObject(gltf.scene)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  controls.target.copy(center)
  const maxDim = Math.max(size.x, size.y, size.z, 0.001)
  camera.position.copy(center).add(new THREE.Vector3(maxDim, maxDim * 0.8, maxDim * 1.2))
  camera.near = maxDim / 100
  camera.far = maxDim * 100
  camera.updateProjectionMatrix()

  loadingEl.classList.add('hidden')

  let raf = 0
  const onResize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    camera.aspect = w / Math.max(h, 1)
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  const animate = () => {
    raf = requestAnimationFrame(animate)
    controls.update()
    renderer.render(scene, camera)
  }
  animate()

  const dispose = () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', onResize)
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose()
        const mat = obj.material
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose())
        } else {
          mat?.dispose()
        }
      }
    })
    dracoLoader.dispose()
    controls.dispose()
    renderer.dispose()
  }

  window.addEventListener('beforeunload', dispose)
}

init().catch((err) => {
  console.error(err)
  const loadingEl = document.getElementById('loading')
  if (loadingEl) {
    loadingEl.innerHTML =
      '<p class="error">Failed to load model. Check console.</p>'
  }
})
