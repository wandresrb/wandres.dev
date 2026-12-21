import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
renderer.setAnimationLoop(frame);
document.body.appendChild(renderer.domElement);

function frame(tiempo, marcoXR) {
  // marcoXR es undefined fuera de sesion, y un XRFrame dentro
  renderer.render(scene, camera);
}
