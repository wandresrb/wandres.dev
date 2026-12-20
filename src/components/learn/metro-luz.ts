import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  InstancedMesh,
  MeshBasicNodeMaterial,
  NormalBlending,
  Object3D,
  OrthographicCamera,
  Scene,
  WebGPURenderer,
} from "three/webgpu";

const MUESTRAS = 160;
const VELOCIDAD = 70;
const ESPERA = 2400;

interface Via {
  path: SVGPathElement;
  grupo: Element;
  puntos: DOMPoint[];
  largo: number;
  fase: number;
  grosor: number;
}

const visible = (el: Element) => {
  const estilo = getComputedStyle(el);
  return estilo.visibility !== "hidden" && Number(estilo.opacity) > 0.4;
};

export async function encender(root: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = root.querySelector<HTMLCanvasElement>("[data-luz]");
  const svg = root.querySelector<SVGSVGElement>("[data-mapa]");
  if (!canvas || !svg) return;

  const vias: Via[] = [];
  const agregar = (
    path: SVGPathElement,
    grupo: Element,
    fase: number,
    grosor: number,
  ) => {
    const largo = path.getTotalLength();
    if (largo <= 0) return;
    const puntos = Array.from({ length: MUESTRAS + 1 }, (_, k) =>
      path.getPointAtLength((largo * k) / MUESTRAS),
    );
    vias.push({ path, grupo, puntos, largo, fase, grosor });
  };
  const core = svg.querySelector("[data-core]");
  const viaCore = core?.querySelector<SVGPathElement>(".via-core");
  if (core && viaCore) {
    agregar(viaCore, core, 0, 1.5);
    agregar(viaCore, core, 0.5, 1.5);
  }
  svg.querySelectorAll("[data-ramal]").forEach((r, i) => {
    const via = r.querySelector<SVGPathElement>(".via");
    if (via) agregar(via, r, (i * 0.37) % 1, 1);
  });
  if (vias.length === 0) return;

  const renderer = new WebGPURenderer({ canvas, antialias: true, alpha: true });
  try {
    await renderer.init();
  } catch {
    canvas.remove();
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, 1, -10, 10);
  const forma = new CircleGeometry(1, 28);
  const materialHalo = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
  });
  const materialNucleo = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
  });
  const halo = new InstancedMesh(forma, materialHalo, vias.length);
  const nucleo = new InstancedMesh(forma, materialNucleo, vias.length);
  scene.add(halo, nucleo);

  const color = new Color();
  const blanco = new Color(0xffffff);
  const oscuro = () =>
    getComputedStyle(document.documentElement).colorScheme.includes("dark");
  const pintar = () => {
    const enOscuro = oscuro();
    vias.forEach((v, i) => {
      const trazo = getComputedStyle(v.path).stroke;
      if (trazo.startsWith("rgb") || trazo.startsWith("#"))
        color.setStyle(trazo);
      halo.setColorAt(i, color);
      nucleo.setColorAt(i, color.clone().lerp(blanco, enOscuro ? 0.7 : 0.85));
    });
    if (halo.instanceColor) halo.instanceColor.needsUpdate = true;
    if (nucleo.instanceColor) nucleo.instanceColor.needsUpdate = true;
    materialHalo.blending = enOscuro ? AdditiveBlending : NormalBlending;
    materialHalo.opacity = enOscuro ? 0.6 : 0.35;
    materialHalo.needsUpdate = true;
    materialNucleo.needsUpdate = true;
  };
  pintar();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", pintar);
  new MutationObserver(() => requestAnimationFrame(pintar)).observe(
    document.documentElement,
    { attributes: true, attributeFilter: ["class", "data-theme", "style"] },
  );

  let enPantalla = true;
  new IntersectionObserver((e) => {
    enPantalla = e.some((x) => x.isIntersecting);
  }).observe(canvas);

  const punto = new Object3D();
  const poner = (
    malla: InstancedMesh,
    i: number,
    x: number,
    y: number,
    angulo: number,
    largo: number,
    ancho: number,
  ) => {
    punto.position.set(x, y, 0);
    punto.rotation.set(0, 0, angulo);
    punto.scale.set(Math.max(largo, 0.001), Math.max(ancho, 0.001), 1);
    punto.updateMatrix();
    malla.setMatrixAt(i, punto.matrix);
  };

  let inicio: number | undefined;
  const cuadro = (ms: number) => {
    inicio ??= ms;
    const caja = canvas.getBoundingClientRect();
    if (caja.width === 0 || caja.height === 0) return;
    renderer.setSize(caja.width, caja.height, false);
    camera.right = caja.width;
    camera.bottom = caja.height;
    camera.updateProjectionMatrix();
    const m = svg.getScreenCTM();
    if (!m) return;
    const escala = Math.hypot(m.a, m.b);
    const aparicion = Math.min(Math.max((ms - inicio - ESPERA) / 900, 0), 1);
    vias.forEach((v, i) => {
      const t = ((((ms - inicio!) / 1000) * VELOCIDAD) / v.largo + v.fase) % 1;
      const f = t * MUESTRAS;
      const k = Math.min(Math.floor(f), MUESTRAS - 1);
      const a = v.puntos[k]!;
      const b = v.puntos[k + 1]!;
      const u = f - k;
      const p = new DOMPoint(
        a.x + (b.x - a.x) * u,
        a.y + (b.y - a.y) * u,
      ).matrixTransform(m);
      const q = b.matrixTransform(m);
      const r = a.matrixTransform(m);
      const angulo = Math.atan2(q.y - r.y, q.x - r.x);
      const extremos = Math.min(1, Math.min(t, 1 - t) * 12);
      const s =
        escala * aparicion * extremos * v.grosor * (visible(v.grupo) ? 1 : 0);
      const x = p.x - caja.left;
      const y = p.y - caja.top;
      poner(halo, i, x, y, angulo, 18 * s, 7 * s);
      poner(nucleo, i, x, y, angulo, 10 * s, 2.4 * s);
    });
    halo.instanceMatrix.needsUpdate = true;
    nucleo.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  };

  renderer.setAnimationLoop((ms) => {
    if (enPantalla && root.dataset.vista !== "tarjetas") cuadro(ms);
  });
}
