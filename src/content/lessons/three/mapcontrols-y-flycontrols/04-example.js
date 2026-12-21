import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';

const controls = new MapControls( camera, renderer.domElement );
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI / 2 - 0.1;   // que no se meta bajo el terreno
controls.minDistance = 5;
controls.maxDistance = 400;

renderer.setAnimationLoop( () => {
  controls.update();
  renderer.render( scene, camera );
} );
