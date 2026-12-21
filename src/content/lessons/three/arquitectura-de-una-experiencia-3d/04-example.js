export function construirEscena(contenedor) {
  const reg = crearRegistro();

  const renderer = reg.anotar(
    new THREE.WebGLRenderer({ antialias: true }),
    () => {
      renderer.setAnimationLoop(null);
      renderer.dispose();
      renderer.domElement.remove();
    },
  );
  contenedor.appendChild(renderer.domElement);

  const geometria = reg.conDispose(new THREE.TorusKnotGeometry(0.7, 0.25, 128, 32));
  const material = reg.conDispose(new THREE.MeshStandardMaterial());
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(geometria, material));

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 4;

  const controls = reg.conDispose(new OrbitControls(camera, renderer.domElement));
  controls.enableDamping = true;

  const ajustar = () => {
    const { clientWidth: w, clientHeight: h } = contenedor;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const ro = reg.observador(new ResizeObserver(ajustar));
  ro.observe(contenedor);
  ajustar();

  reg.escuchar(renderer.domElement, 'webglcontextlost', (e) => {
    e.preventDefault();
    renderer.setAnimationLoop(null);
  });

  return {
    scene,
    camera,
    renderer,
    frame(dt) {
      controls.update();
      renderer.render(scene, camera);
    },
    destruir: reg.destruir,
  };
}
