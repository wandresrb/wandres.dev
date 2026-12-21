import { onMount, onCleanup, createSignal, createEffect } from 'solid-js';
import * as THREE from 'three';

export default function Escena() {
  let contenedor;
  const [velocidad, setVelocidad] = createSignal(1);

  // Referencias que los efectos van a tocar. Viven en el cierre del
  // componente, que se ejecuta una vez y nunca mas.
  let malla, renderer, scene, camera, controlVelocidad = 1;

  onMount(() => {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    contenedor.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 4;

    const geometria = new THREE.TorusKnotGeometry(0.7, 0.25, 128, 32);
    const material = new THREE.MeshStandardMaterial({ roughness: 0.3 });
    malla = new THREE.Mesh(geometria, material);
    scene.add(malla, new THREE.HemisphereLight(0xffffff, 0x223344, 2));

    const ajustar = () => {
      const { clientWidth: w, clientHeight: h } = contenedor;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const observador = new ResizeObserver(ajustar);
    observador.observe(contenedor);
    ajustar();

    const reloj = new THREE.Timer();
    reloj.connect(document);
    renderer.setAnimationLoop((marca) => {
      reloj.update(marca);
      const dt = Math.min(reloj.getDelta(), 1 / 30);
      malla.rotation.y += dt * controlVelocidad;
      renderer.render(scene, camera);
    });

    onCleanup(() => {
      renderer.setAnimationLoop(null);
      observador.disconnect();
      reloj.dispose();
      geometria.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    });
  });

  // Este efecto se ejecuta cuando cambia la senal, y solo hace una
  // asignacion. Ni reconciliacion ni recreacion de la escena.
  createEffect(() => {
    controlVelocidad = velocidad();
  });

  return (
    <>
      <div ref={contenedor} style={{ width: '100%', height: '60vh' }} />
      <input
        type="range" min="0" max="5" step="0.1"
        value={velocidad()}
        onInput={(e) => setVelocidad(Number(e.currentTarget.value))}
      />
    </>
  );
}
