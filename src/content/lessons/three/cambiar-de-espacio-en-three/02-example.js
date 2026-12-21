import * as THREE from 'three';

const scene = new THREE.Scene();

const brazo = new THREE.Group();
brazo.position.set(3, 1, 0);
brazo.rotation.y = Math.PI / 2;
scene.add(brazo);

const mano = new THREE.Object3D();
mano.position.set(0, 0, 2);       // dos unidades por delante del brazo
brazo.add(mano);

scene.updateMatrixWorld(true);

// Posicion global de la mano, sin componer matrices a mano.
const posicionGlobal = new THREE.Vector3();
mano.getWorldPosition(posicionGlobal);
console.log('mano en el mundo:', posicionGlobal.toArray());   // (5, 1, 0)

// Un punto local de la mano llevado al mundo.
const puntoLocal = new THREE.Vector3(0, 0.5, 0);
const puntoGlobal = mano.localToWorld(puntoLocal.clone());
console.log('punto en el mundo:', puntoGlobal.toArray());

// Y el camino inverso: donde cae un punto del mundo dentro de la mano.
const enLocal = mano.worldToLocal(new THREE.Vector3(5, 1, 0));
console.log('el origen de la mano en su propio espacio:', enLocal.toArray());

// Una direccion, no un punto: no debe recibir la traslacion.
const direccionLocal = new THREE.Vector3(0, 0, 1);
const direccionGlobal = direccionLocal
  .clone()
  .transformDirection(mano.matrixWorld);
console.log('hacia donde apunta la mano:', direccionGlobal.toArray());
