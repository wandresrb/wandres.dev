import * as THREE from 'three';

const g = new THREE.BoxGeometry();
const m = new THREE.MeshStandardMaterial({ map: unaTextura });
const malla = new THREE.Mesh(g, m);
scene.add(malla);
renderer.render(scene, camera);

scene.remove(malla);
renderer.render(scene, camera);

// El objeto ya no se dibuja, pero:
console.log(renderer.info.memory.geometries); // sigue contando la geometria
console.log(renderer.info.memory.textures);   // sigue contando la textura
