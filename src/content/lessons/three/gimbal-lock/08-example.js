import * as THREE from 'three';

const grados = THREE.MathUtils.degToRad;

// Angulo central en 90 grados: solo importa la suma del primero y el tercero.
const p = new THREE.Quaternion().setFromEuler(new THREE.Euler(grados(20), grados(90), grados(50), 'XYZ'));
const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(grados(60), grados(90), grados(10), 'XYZ'));
const r = new THREE.Quaternion().setFromEuler(new THREE.Euler(grados(0),  grados(90), grados(70), 'XYZ'));

console.log('p igual a q:', p.angleTo(q) < 1e-6);   // true, ambas suman 70
console.log('p igual a r:', p.angleTo(r) < 1e-6);   // true, tambien suma 70

// Fuera del bloqueo, las mismas ternas dan orientaciones distintas.
const s = new THREE.Quaternion().setFromEuler(new THREE.Euler(grados(20), grados(80), grados(50), 'XYZ'));
const t = new THREE.Quaternion().setFromEuler(new THREE.Euler(grados(60), grados(80), grados(10), 'XYZ'));
console.log('con Y a 80 grados difieren:', THREE.MathUtils.radToDeg(s.angleTo(t)).toFixed(2));
