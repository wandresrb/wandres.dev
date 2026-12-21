import * as THREE from 'three';

const scene = new THREE.Scene();
const indice = new Map();

scene.addEventListener('childadded', (evento) => {
  indice.set(evento.child.uuid, evento.child);
});

scene.addEventListener('childremoved', (evento) => {
  indice.delete(evento.child.uuid);
});

const a = new THREE.Object3D();
scene.add(a);
console.log('indexados:', indice.size);      // 1
scene.remove(a);
console.log('indexados:', indice.size);      // 0
