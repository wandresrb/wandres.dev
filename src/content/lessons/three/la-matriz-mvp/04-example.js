import * as THREE from 'three';

const camara = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 100);
const e = camara.projectionMatrix.elements;

const fovRad = THREE.MathUtils.degToRad(camara.fov);
const factorVertical = 1 / Math.tan(fovRad / 2);

console.log('factor vertical calculado:', factorVertical.toFixed(6));
console.log('factor vertical en la matriz:', e[5].toFixed(6));            // coinciden
console.log('factor horizontal:', e[0].toFixed(6));                        // el vertical entre el aspecto
console.log('vertical entre aspecto:', (factorVertical / camara.aspect).toFixed(6));

// Cambiar el campo de vision sin recalcular no tiene ningun efecto.
camara.fov = 25;
console.log('sin actualizar:', camara.projectionMatrix.elements[5].toFixed(6));
camara.updateProjectionMatrix();
console.log('tras actualizar:', camara.projectionMatrix.elements[5].toFixed(6));
