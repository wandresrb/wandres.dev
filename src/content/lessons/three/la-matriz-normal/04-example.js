import * as THREE from 'three';

// Una superficie inclinada 45 grados en el plano YZ.
const tangente = new THREE.Vector3(0, 1, 1).normalize();
const normal = new THREE.Vector3(0, 1, -1).normalize();
console.log('perpendiculares al principio:', normal.dot(tangente).toFixed(6));  // 0

// Escala no uniforme: el triple de alto.
const modelo = new THREE.Matrix4().makeScale(1, 3, 1);
const m3 = new THREE.Matrix3().setFromMatrix4(modelo);

// La tangente si se transforma con la matriz de modelo.
const tangenteNueva = tangente.clone().applyMatrix3(m3).normalize();

// Normal transformada MAL, con la matriz de modelo.
const normalMal = normal.clone().applyMatrix3(m3).normalize();
console.log('mal, ya no es perpendicular:', normalMal.dot(tangenteNueva).toFixed(4));  // 0.8

// Normal transformada BIEN, con la traspuesta de la inversa.
const matrizNormal = new THREE.Matrix3().getNormalMatrix(modelo);
const normalBien = normal.clone().applyNormalMatrix(matrizNormal);
console.log('bien, sigue perpendicular:', normalBien.dot(tangenteNueva).toFixed(6)); // 0

console.log('normal mal:', normalMal.toArray().map((n) => +n.toFixed(3)));
console.log('normal bien:', normalBien.toArray().map((n) => +n.toFixed(3)));
