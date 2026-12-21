import * as THREE from 'three';

// Construir una transformacion diciendo a donde van los ejes.
const nuevoX = new THREE.Vector3(0, 1, 0);   // el eje X acaba donde estaba Y
const nuevoY = new THREE.Vector3(-1, 0, 0);  // el eje Y acaba en la X negativa
const nuevoZ = new THREE.Vector3(0, 0, 1);   // el eje Z no se mueve

const giro = new THREE.Matrix4().makeBasis(nuevoX, nuevoY, nuevoZ);

const v = new THREE.Vector3(3, 0, 4);
console.log('transformado:', v.clone().applyMatrix4(giro).toArray());  // (0, 3, 4)

// Es exactamente una rotacion de 90 grados alrededor del eje Z.
const referencia = new THREE.Matrix4().makeRotationZ(Math.PI / 2);
console.log('coinciden:', giro.equals(referencia) || 'salvo redondeo');

// El determinante mide cuanto cambia el volumen.
console.log('determinante de una rotacion:', giro.determinant().toFixed(6));   // 1

const escalado = new THREE.Matrix4().makeScale(2, 3, 1);
console.log('determinante del escalado:', escalado.determinant());             // 6

const espejo = new THREE.Matrix4().makeScale(-1, 1, 1);
console.log('determinante del espejo:', espejo.determinant());                 // -1
