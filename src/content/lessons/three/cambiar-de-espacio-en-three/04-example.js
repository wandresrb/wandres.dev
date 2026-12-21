import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11111b);
const camera = new THREE.PerspectiveCamera(
  50, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 1.5, 6);

scene.add(new THREE.AmbientLight(0xffffff, 1.5));
const luz = new THREE.DirectionalLight(0xffffff, 2.5);
luz.position.set(3, 4, 2);
scene.add(luz);

const objetivo = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.6, 1),
  new THREE.MeshStandardMaterial({ color: 0xa6e3a1, flatShading: true })
);
scene.add(objetivo);

const etiqueta = document.createElement('div');
etiqueta.textContent = 'objetivo';
etiqueta.style.cssText =
  'position:fixed;padding:4px 8px;background:#181825;color:#cdd6f4;' +
  'border-radius:6px;font:14px system-ui;pointer-events:none;transform:translate(-50%,-50%)';
document.body.appendChild(etiqueta);

const _mundo = new THREE.Vector3();
const _vista = new THREE.Vector3();

function colocarEtiqueta() {
  objetivo.getWorldPosition(_mundo);

  // Comprobacion imprescindible: en espacio de vista, lo visible tiene Z negativa.
  _vista.copy(_mundo).applyMatrix4(camera.matrixWorldInverse);
  if (_vista.z >= 0) {
    etiqueta.style.display = 'none';
    return;
  }
  etiqueta.style.display = 'block';

  const ndc = _mundo.clone().project(camera);
  const x = (ndc.x * 0.5 + 0.5) * renderer.domElement.clientWidth;
  const y = (1 - (ndc.y * 0.5 + 0.5)) * renderer.domElement.clientHeight;

  etiqueta.style.left = `${x}px`;
  etiqueta.style.top = `${y}px`;
}

renderer.setAnimationLoop((tiempo) => {
  const t = tiempo / 1000;
  objetivo.position.set(Math.sin(t) * 3, Math.sin(t * 1.7) * 0.8, Math.cos(t) * 3);
  renderer.render(scene, camera);
  colocarEtiqueta();
});
