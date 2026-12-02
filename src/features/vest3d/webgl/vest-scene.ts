import {
  ACESFilmicToneMapping,
  AmbientLight,
  Box3,
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SpotLight,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { VEST_PARTS, VISIBLE_NODES, partProgress, type VestPartId } from '../parts';

/**
 * The 3D vest (F15): the configurator's illustrative carrier, recolored to the brand navy and
 * lit like an object on a stage (OTTO): a key light follows the pointer and an Impact-red rim
 * outlines the vest. Two uses share it: the home hero (pointer tilt) and the warranty page
 * (scroll assembly). Renders on demand only (webgl-onyx skill).
 */
export interface VestScene {
  /** Pointer in -1…1 (x right, y up). The vest turns toward it and the key light follows. */
  setPointer(x: number, y: number): void;
  /** 0 = taken apart, 1 = assembled. */
  setAssembly(progress: number): void;
  /** Base turn of the vest in radians (e.g. scroll-driven rotation). */
  setTurn(radians: number): void;
  resize(): void;
  /** Pause/resume rendering (off-screen, hidden tab). */
  setActive(active: boolean): void;
  dispose(): void;
}

export interface VestSceneOptions {
  canvas: HTMLCanvasElement;
  modelUrl: string;
  mobile: boolean;
  /** Start assembled (hero) or apart (warranty). */
  assembled: boolean;
  /** Where the vest sits in the canvas, as a share of the width (0.5 = centered). */
  anchorX?: number;
  onReady: () => void;
  onFail: () => void;
}

const PALETTE = {
  fabric: new Color('#0f2742'),
  dressed: new Color('#102a46'),
  webbing: new Color('#0b1d33'),
  metal: new Color('#a4b0be'),
  velcro: new Color('#1c3a5e'),
  panel: new Color('#a4b0be'),
} as const;

function brandMaterial(name: string): MeshStandardMaterial {
  if (name.includes('metal') || name.includes('grommet') || name.includes('zip')) {
    return new MeshStandardMaterial({ color: PALETTE.metal, metalness: 0.85, roughness: 0.32 });
  }
  if (name.includes('webbing')) {
    return new MeshStandardMaterial({ color: PALETTE.webbing, roughness: 0.95 });
  }
  if (name.includes('velcro')) {
    return new MeshStandardMaterial({ color: PALETTE.velcro, roughness: 1 });
  }
  if (name.includes('dressed')) {
    return new MeshStandardMaterial({ color: PALETTE.dressed, roughness: 0.92 });
  }
  return new MeshStandardMaterial({ color: PALETTE.fabric, roughness: 0.88 });
}

export async function createVestScene(options: VestSceneOptions): Promise<VestScene> {
  const { canvas, mobile } = options;
  const dpr = Math.min(window.devicePixelRatio, mobile ? 1.5 : 2);
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: dpr < 1.5,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.05, 20);
  camera.position.set(0, 0.4, 2.35);

  scene.add(new AmbientLight('#27466e', 0.45));
  const key = new SpotLight('#ffffff', 26, 6, Math.PI / 7, 0.55, 1.4);
  key.position.set(0.8, 1.4, 1.8);
  scene.add(key, key.target);
  const rim = new DirectionalLight('#ec1d23', 3.2);
  rim.position.set(-1.6, 0.9, -1.4);
  const fill = new DirectionalLight('#a4b0be', 0.9);
  fill.position.set(-1.2, 0.4, 1.4);
  scene.add(rim, fill);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(options.modelUrl);

  const vest = new Group();
  const turn = new Group();
  turn.add(vest);
  scene.add(turn);

  const materials = new Map<string, MeshStandardMaterial>();
  const owned: Material[] = [];
  const nodes = new Map<string, Object3D>();
  gltf.scene.traverse((obj) => {
    if (obj.name) nodes.set(obj.name, obj);
    if (obj instanceof Mesh) {
      const swap = (m: Material) => {
        const name = m.name || 'mat_fabric';
        let mat = materials.get(name);
        if (!mat) {
          mat = brandMaterial(name);
          materials.set(name, mat);
          owned.push(mat);
        }
        m.dispose();
        return mat;
      };
      obj.material = Array.isArray(obj.material) ? obj.material.map(swap) : swap(obj.material);
    }
  });
  const root = gltf.scene.getObjectByName('vest_root') ?? gltf.scene;
  for (const child of [...root.children]) {
    child.visible = VISIBLE_NODES.has(child.name);
  }
  vest.add(gltf.scene);

  // Ballistic panels: not in the carrier model, built from the shells (slightly smaller, inside).
  const panelMaterial = new MeshStandardMaterial({
    color: PALETTE.panel,
    metalness: 0.35,
    roughness: 0.45,
    emissive: new Color('#113559'),
    emissiveIntensity: 0.4,
  });
  owned.push(panelMaterial);
  const panelFrom = (shellName: string, z: number): Object3D | undefined => {
    const shell = nodes.get(shellName);
    if (!(shell instanceof Mesh)) return undefined;
    const panel = new Mesh(shell.geometry, panelMaterial);
    // The model is quantized: copy the node transform, then shrink inside the shell.
    panel.position.copy(shell.position);
    panel.position.z = z;
    panel.quaternion.copy(shell.quaternion);
    panel.scale.copy(shell.scale).multiply(new Vector3(0.84, 0.84, 0.5));
    root.add(panel);
    return panel;
  };

  // One wrapper per part so the assembly offsets never fight the model transforms.
  const parts = VEST_PARTS.map((part) => {
    const wrapper = new Group();
    root.add(wrapper);
    const members: Object3D[] = [];
    if (part.id === 'back-panel' || part.id === 'front-panel') {
      const panel = panelFrom(
        part.id === 'back-panel' ? 'shell_back' : 'shell_front',
        part.id === 'back-panel' ? -0.1 : 0.1,
      );
      if (panel) members.push(panel);
    } else {
      for (const name of part.nodes) {
        const node = nodes.get(name);
        if (node) members.push(node);
      }
    }
    for (const m of members) wrapper.add(m);
    return { id: part.id as VestPartId, wrapper, from: new Vector3(...part.from) };
  });

  // Frame the assembled vest.
  const box = new Box3().setFromObject(vest);
  const center = box.getCenter(new Vector3());
  vest.position.sub(center);
  turn.position.y = 0.36;

  // State (targets are set by events; the frame loop eases toward them).
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let assembly = options.assembled ? 1 : 0;
  let assemblyTarget = assembly;
  // Three-quarter view at rest, like a product shot.
  const REST_TURN = -0.55;
  let baseTurn = 0;
  let baseTurnTarget = 0;
  let active = true;
  let frame = 0;
  let disposed = false;

  const applyAssembly = () => {
    parts.forEach((part, i) => {
      const t = partProgress(assembly, i, parts.length);
      part.wrapper.position.copy(part.from).multiplyScalar(1 - t);
      part.wrapper.rotation.y = (1 - t) * (i % 2 ? 0.6 : -0.6);
      part.wrapper.visible = t > 0.001;
    });
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Shift the view so the vest sits at anchorX of the canvas.
    const anchor = options.anchorX ?? 0.5;
    camera.setViewOffset(w, h, (0.5 - anchor) * w, 0, w, h);
    camera.updateProjectionMatrix();
    request();
  };

  const tick = () => {
    frame = 0;
    if (disposed || !active) return;
    const ease = 0.085;
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    assembly += (assemblyTarget - assembly) * 0.14;
    baseTurn += (baseTurnTarget - baseTurn) * 0.12;

    turn.rotation.y = REST_TURN + baseTurn + pointer.x * 0.55;
    turn.rotation.x = -pointer.y * 0.16;
    key.position.set(0.3 + pointer.x * 1.6, 1.1 + pointer.y * 0.9, 1.8);
    applyAssembly();
    renderer.render(scene, camera);

    const moving =
      Math.abs(pointer.tx - pointer.x) > 1e-4 ||
      Math.abs(pointer.ty - pointer.y) > 1e-4 ||
      Math.abs(assemblyTarget - assembly) > 1e-4 ||
      Math.abs(baseTurnTarget - baseTurn) > 1e-4;
    if (moving) request();
  };

  function request() {
    if (!frame && active && !disposed) frame = requestAnimationFrame(tick);
  }

  const onLost = (event: Event) => {
    event.preventDefault();
    options.onFail();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  // Dev only: lets scripts/render-vest-poster.mjs grab a still of the first frame.
  if (process.env.NODE_ENV !== 'production') {
    (window as unknown as { __vestCapture?: () => string }).__vestCapture = () => {
      renderer.render(scene, camera);
      return canvas.toDataURL('image/png');
    };
  }
  applyAssembly();
  resize();
  await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  options.onReady();

  return {
    setPointer(x, y) {
      pointer.tx = MathUtils.clamp(x, -1, 1);
      pointer.ty = MathUtils.clamp(y, -1, 1);
      request();
    },
    setAssembly(progress) {
      assemblyTarget = MathUtils.clamp(progress, 0, 1);
      request();
    },
    setTurn(radians) {
      baseTurnTarget = radians;
      request();
    },
    resize,
    setActive(next) {
      active = next;
      if (next) request();
    },
    dispose() {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', onLost);
      gltf.scene.traverse((obj) => {
        if (obj instanceof Mesh) obj.geometry.dispose();
      });
      for (const m of owned) m.dispose();
      renderer.dispose();
    },
  };
}
