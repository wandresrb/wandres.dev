import * as THREE from 'three';

const scene = new THREE.Scene();

const mano = new THREE.Group();
mano.position.set(2, 1.5, 0);
scene.add(mano);

const herramienta = new THREE.Mesh(
  new THREE.BoxGeometry(0.2, 0.2, 0.6),
  new THREE.MeshNormalMaterial()
);
herramienta.position.set(-3, 0, 1);      // tirada en el suelo
scene.add(herramienta);
scene.updateMatrixWorld(true);

const antes = new THREE.Vector3();
herramienta.getWorldPosition(antes);

// attach conserva la posicion en el mundo: no hay salto visual.
mano.attach(herramienta);
scene.updateMatrixWorld(true);

const despues = new THREE.Vector3();
herramienta.getWorldPosition(despues);

console.log('posicion de mundo conservada:', antes.distanceTo(despues) < 1e-6);
console.log('posicion local recalculada:', herramienta.position.toArray()
  .map((n) => +n.toFixed(3)));      // (-5, -1.5, 1)
