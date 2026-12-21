import * as THREE from 'three';

const materialOverdraw = new THREE.MeshBasicMaterial({
  color: 0x111111,
  blending: THREE.AdditiveBlending,
  depthTest: false,
  depthWrite: false,
  transparent: true,
});

function verOverdraw(scene, renderer, camera) {
  const anterior = scene.overrideMaterial;
  scene.overrideMaterial = materialOverdraw;
  renderer.render(scene, camera);
  scene.overrideMaterial = anterior;
}
