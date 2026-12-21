import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(800, 600);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 800 / 600, 0.1, 100);
camera.position.set(0, 0, 5);

const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshNormalMaterial();

for (let i = 0; i < 40; i++) {
  const cubo = new THREE.Mesh(geometry, material);
  cubo.position.set(
    THREE.MathUtils.randFloatSpread(8),
    THREE.MathUtils.randFloatSpread(8),
    THREE.MathUtils.randFloatSpread(8)
  );
  scene.add(cubo);
}

renderer.render(scene, camera);

// El trabajo que acaba de hacer el motor, en numeros.
console.log('geometrias en GPU:', renderer.info.memory.geometries);
console.log('texturas en GPU:', renderer.info.memory.textures);
console.log('programas compilados:', renderer.info.programs.length);
console.log('ordenes de dibujo:', renderer.info.render.calls);
console.log('triangulos:', renderer.info.render.triangles);
