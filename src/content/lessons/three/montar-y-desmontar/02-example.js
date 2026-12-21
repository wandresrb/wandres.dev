import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Crea una escena montada sobre un contenedor del DOM.
 * @param {HTMLElement} contenedor
 * @returns {{ destruir: () => void, pausar: () => void, reanudar: () => void }}
 */
export function crearEscena(contenedor) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  contenedor.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 1.5, 4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  const geometria = new THREE.TorusKnotGeometry(0.7, 0.25, 128, 32);
  const material = new THREE.MeshStandardMaterial({ roughness: 0.3 });
  const malla = new THREE.Mesh(geometria, material);
  scene.add(malla);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 2));

  const reloj = new THREE.Timer();
  reloj.connect(document);

  function ajustar() {
    const { clientWidth: w, clientHeight: h } = contenedor;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const observador = new ResizeObserver(ajustar);
  observador.observe(contenedor);
  ajustar();

  function frame(marca) {
    reloj.update(marca);
    const dt = reloj.getDelta();
    malla.rotation.y += dt * 0.5;
    controls.update();
    renderer.render(scene, camera);
  }

  renderer.setAnimationLoop(frame);

  return {
    pausar() {
      renderer.setAnimationLoop(null);
    },
    reanudar() {
      reloj.reset();         // descarta el salto acumulado mientras estaba parado
      renderer.setAnimationLoop(frame);
    },
    destruir() {
      renderer.setAnimationLoop(null);
      observador.disconnect();
      reloj.dispose();       // quita el escucha de visibilitychange que puso connect
      controls.dispose();
      geometria.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
