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
malla.scale.set(1, 2, 1);
scene.add(malla);

// Sin esto, las matrices de mundo son las del fotograma anterior.
scene.updateMatrixWorld(true);
camera.updateMatrixWorld(true);

// Una esquina del cubo, tal como esta en el atributo de posiciones.
const enModelo = new THREE.Vector3(0.5, 0.5, 0.5);
console.log('1. modelo:', enModelo.toArray());

const enMundo = enModelo.clone().applyMatrix4(malla.matrixWorld);
console.log('2. mundo:', enMundo.toArray());          // (2.5, 1, -0.5)

// La matriz de vista es la inversa de la matriz de mundo de la camara.
const enVista = enMundo.clone().applyMatrix4(camera.matrixWorldInverse);
console.log('3. vista:', enVista.toArray());          // Z negativa: esta delante

// En espacio de recorte hace falta la cuarta componente.
const enRecorte = new THREE.Vector4(enVista.x, enVista.y, enVista.z, 1)
  .applyMatrix4(camera.projectionMatrix);
console.log('4. recorte:', enRecorte.toArray());

// La division por w produce las coordenadas normalizadas.
const ndc = new THREE.Vector3(
  enRecorte.x / enRecorte.w,
  enRecorte.y / enRecorte.w,
  enRecorte.z / enRecorte.w
);
console.log('5. normalizado:', ndc.toArray());

// Y el atajo que hace los pasos 2 a 5 de una vez.
const atajo = enModelo.clone().applyMatrix4(malla.matrixWorld).project(camera);
console.log('igual que project:', atajo.distanceTo(ndc) < 1e-9);
