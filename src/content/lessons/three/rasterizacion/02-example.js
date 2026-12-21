import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  55, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 0, 3);

// Un plano visto casi de canto: el caso donde la correccion de perspectiva se nota.
const textura = new THREE.TextureLoader().load(
  'https://threejs.org/examples/textures/uv_grid_opengl.jpg'
);
textura.colorSpace = THREE.SRGBColorSpace;

const suelo = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20, 1, 1),
  new THREE.MeshBasicMaterial({ map: textura, side: THREE.DoubleSide })
);
suelo.rotation.x = -Math.PI / 2;
suelo.position.y = -0.8;
scene.add(suelo);

// side controla el descarte de caras traseras: FrontSide descarta la mitad
// de los triangulos de un objeto cerrado sin generar un solo fragmento.
const esfera = new THREE.Mesh(
  new THREE.SphereGeometry(0.8, 48, 24),
  new THREE.MeshBasicMaterial({ map: textura, side: THREE.FrontSide })
);
scene.add(esfera);

renderer.setAnimationLoop(() => {
  esfera.rotation.y += 0.004;
  renderer.render(scene, camera);

  // Triangulos enviados tras el descarte por frustum. El descarte de caras
  // traseras ocurre mas tarde, en el rasterizador, y no aparece en este contador.
  if (renderer.info.render.frame % 120 === 0) {
    console.log('triangulos enviados:', renderer.info.render.triangles);
  }
});
