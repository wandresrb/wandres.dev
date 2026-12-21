import * as THREE from 'three';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 100);
camera.position.set(0, 2, 6);
camera.lookAt(0, 0, 0);

const malla = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial()
);
malla.position.set(2, 0, -1);
scene.add(malla);

scene.updateMatrixWorld(true);
camera.updateMatrixWorld(true);
camera.updateProjectionMatrix();

// La matriz de vista es literalmente la inversa de la de mundo de la camara.
const vistaAMano = camera.matrixWorld.clone().invert();
console.log('vista coincide:', vistaAMano.equals(camera.matrixWorldInverse));

// La cadena completa, montada en el orden correcto.
const mvp = new THREE.Matrix4()
  .multiply(camera.projectionMatrix)
  .multiply(camera.matrixWorldInverse)
  .multiply(malla.matrixWorld);

const vertice = new THREE.Vector3(0.5, 0.5, 0.5);

// applyMatrix4 sobre un Vector3 hace tambien la division por w.
const porLaCadena = vertice.clone().applyMatrix4(mvp);
const porProject = vertice.clone().applyMatrix4(malla.matrixWorld).project(camera);
console.log('mismo resultado:', porLaCadena.distanceTo(porProject) < 1e-9);
