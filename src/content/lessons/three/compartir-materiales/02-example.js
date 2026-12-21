import * as THREE from 'three';

const a = new THREE.MeshStandardMaterial({ color: 0xff0000 });
const b = new THREE.MeshStandardMaterial({ color: 0x00ff00 });

scene.add(new THREE.Mesh(new THREE.BoxGeometry(), a));
scene.add(new THREE.Mesh(new THREE.BoxGeometry(), b));

renderer.render(scene, camera);

// Dos materiales, un solo programa: el color es un uniform, no una define
console.log(renderer.info.programs.length);
