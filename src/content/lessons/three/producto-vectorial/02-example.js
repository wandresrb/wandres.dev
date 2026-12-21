import * as THREE from 'three';

const a = new THREE.Vector3(0, 0, 0);
const b = new THREE.Vector3(1, 0, 0);
const c = new THREE.Vector3(0, 1, 0);

const ab = new THREE.Vector3().subVectors(b, a);
const ac = new THREE.Vector3().subVectors(c, a);

const normal = new THREE.Vector3().crossVectors(ab, ac);
console.log('area del triangulo:', normal.length() / 2);   // 0.5
console.log('normal unitaria:', normal.normalize());        // (0, 0, 1)

// Invertir el orden invierte la normal: mismo triangulo, cara opuesta.
const invertida = new THREE.Vector3().crossVectors(ac, ab).normalize();
console.log('con el orden opuesto:', invertida);            // (0, 0, -1)

// Three.js tiene una utilidad especifica que hace exactamente esto.
const normalDirecta = new THREE.Vector3();
THREE.Triangle.getNormal(a, b, c, normalDirecta);
console.log('con Triangle.getNormal:', normalDirecta);      // (0, 0, 1)
