import * as THREE from 'three';

const proyeccion = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 100).projectionMatrix;
const e = proyeccion.elements;

// Ultima fila de la matriz, en almacenamiento por columnas.
console.log('ultima fila:', [e[3], e[7], e[11], e[15]]);   // (0, 0, -1, 0)

// Un punto en espacio de vista, a cinco unidades por delante de la camara.
const enVista = new THREE.Vector4(1, 0.5, -5, 1);
const enRecorte = enVista.clone().applyMatrix4(proyeccion);
console.log('w del recorte:', enRecorte.w);                // 5, la profundidad

const ndc = new THREE.Vector3(
  enRecorte.x / enRecorte.w,
  enRecorte.y / enRecorte.w,
  enRecorte.z / enRecorte.w
);
console.log('normalizado:', ndc.toArray().map((n) => +n.toFixed(4)));

// El mismo punto al doble de distancia ocupa la mitad en pantalla.
const lejos = new THREE.Vector4(1, 0.5, -10, 1).applyMatrix4(proyeccion);
console.log('mitad de tamano:', (lejos.x / lejos.w / (enRecorte.x / enRecorte.w)).toFixed(4));
