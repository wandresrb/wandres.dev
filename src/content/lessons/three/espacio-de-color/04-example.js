import * as THREE from 'three';

// Un gris medio interpretado como sRGB, llevado al espacio de trabajo.
const c = new THREE.Color().setRGB(0.5, 0.5, 0.5, THREE.SRGBColorSpace);
console.log(c.r);            // 0.2140: eso es media escala, no media luz

// Sumar dos luces asi: en lineal, y despues recodificar para mostrarlo.
const suma = new THREE.Color(c.r * 2, c.g * 2, c.b * 2);
THREE.ColorManagement.workingToColorSpace(suma, THREE.SRGBColorSpace);
console.log(suma.r);         // 0.6867, un gris claro, no blanco quemado

// La suma ingenua sobre valores codificados habria dado 1.0.
