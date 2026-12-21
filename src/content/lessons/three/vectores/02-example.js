import * as THREE from 'three';

const jugador = new THREE.Vector3(3, 0, 4);
const enemigo = new THREE.Vector3(9, 0, 12);

// La resta como operacion fundamental: direccion y distancia de un tiron.
const haciaElEnemigo = new THREE.Vector3().subVectors(enemigo, jugador);
console.log('distancia:', haciaElEnemigo.length());        // 10
console.log('distancia al cuadrado:', haciaElEnemigo.lengthSq()); // 100

const direccion = haciaElEnemigo.clone().normalize();
console.log('direccion unitaria:', direccion);             // (0.6, 0, 0.8)

// Avanzar dos unidades hacia el enemigo, sin tocar los vectores originales.
const nuevaPosicion = jugador.clone().addScaledVector(direccion, 2);
console.log('nueva posicion:', nuevaPosicion);             // (4.2, 0, 5.6)

// Comparar distancias sin raiz cuadrada.
const objetivos = [new THREE.Vector3(1, 0, 1), new THREE.Vector3(8, 0, 8)];
const masCercano = objetivos.reduce((a, b) =>
  a.distanceToSquared(jugador) < b.distanceToSquared(jugador) ? a : b
);
console.log('mas cercano:', masCercano);
