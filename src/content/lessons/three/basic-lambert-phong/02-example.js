import * as THREE from 'three';

const scene = new THREE.Scene();
scene.add(new THREE.AmbientLight(0xffffff, 0.4));

const foco = new THREE.DirectionalLight(0xffffff, 2.5);
foco.position.set(3, 4, 5);
scene.add(foco);

const geometria = new THREE.SphereGeometry(0.8, 48, 24);

const materiales = [
  new THREE.MeshBasicMaterial({ color: 0x89b4fa }),
  new THREE.MeshLambertMaterial({ color: 0x89b4fa }),
  new THREE.MeshPhongMaterial({
    color: 0x89b4fa,
    specular: 0x555555,
    shininess: 60
  }),
  new THREE.MeshPhongMaterial({
    color: 0x89b4fa,
    specular: 0xffffff,
    shininess: 400   // brillo diminuto: plastico muy pulido
  })
];

materiales.forEach((material, i) => {
  const esfera = new THREE.Mesh(geometria, material);
  esfera.position.x = (i - 1.5) * 2;
  scene.add(esfera);
});

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(
  45, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.z = 8;

renderer.setAnimationLoop(() => renderer.render(scene, camera));
