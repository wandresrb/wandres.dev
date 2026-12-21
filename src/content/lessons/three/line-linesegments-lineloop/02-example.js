import * as THREE from 'three';

const scene = new THREE.Scene();

const caja = new THREE.BoxGeometry(2, 2, 2);

// Solo las aristas donde hay un cambio de orientacion mayor de 15 grados.
const aristas = new THREE.EdgesGeometry(caja, 15);
const contorno = new THREE.LineSegments(
  aristas,
  new THREE.LineBasicMaterial({ color: 0x89b4fa })
);

const solido = new THREE.Mesh(
  caja,
  new THREE.MeshBasicMaterial({ color: 0x1e1e2e })
);

// El solido rellena el z-buffer y evita que se vean las aristas traseras.
solido.material.polygonOffset = true;
solido.material.polygonOffsetFactor = 1;
solido.material.polygonOffsetUnits = 1;

scene.add(solido, contorno);
