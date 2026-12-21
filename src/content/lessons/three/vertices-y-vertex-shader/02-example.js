import * as THREE from 'three';

const cubo = new THREE.BoxGeometry(1, 1, 1);
console.log('vertices:', cubo.attributes.position.count);          // 24
console.log('indices:', cubo.index.count);                          // 36
console.log('triangulos:', cubo.index.count / 3);                   // 12
console.log('atributos:', Object.keys(cubo.attributes));            // position, normal, uv

const esfera = new THREE.SphereGeometry(1, 32, 16);
console.log('vertices de la esfera:', esfera.attributes.position.count);
console.log('indices de la esfera:', esfera.index.count);
