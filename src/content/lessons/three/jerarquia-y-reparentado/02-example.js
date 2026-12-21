import * as THREE from 'three';

const scene = new THREE.Scene();
const grupoA = new THREE.Group();
const grupoB = new THREE.Group();
scene.add(grupoA, grupoB);

const objeto = new THREE.Object3D();
grupoA.add(objeto);
console.log('padre:', grupoA.children.includes(objeto));    // true

// Anadir a otro padre lo quita del primero automaticamente.
grupoB.add(objeto);
console.log('sigue en A:', grupoA.children.includes(objeto)); // false
console.log('ahora en B:', grupoB.children.includes(objeto)); // true

objeto.removeFromParent();
console.log('sin padre:', objeto.parent);                     // null

grupoB.clear();
console.log('hijos de B:', grupoB.children.length);           // 0
