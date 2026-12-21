import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const bloom = new UnrealBloomPass(
  new THREE.Vector2( innerWidth, innerHeight ),   // resolution
  0.6,                                            // strength
  0.4,                                            // radius
  0.85                                            // threshold
);
