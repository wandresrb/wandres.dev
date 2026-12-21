// Diagnostico rapido: sustituye todos los materiales de la escena sin tocar nada.
scene.overrideMaterial = new THREE.MeshNormalMaterial({ flatShading: false });
renderer.render(scene, camera);
scene.overrideMaterial = null;
