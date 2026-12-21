import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });

const ktx2 = new KTX2Loader()
  .setTranscoderPath('/jsm/libs/basis/')
  .setPath('/texturas/')
  .detectSupport(renderer);

const albedo = await ktx2.loadAsync('caja_color.ktx2');
const material = new THREE.MeshStandardMaterial({ map: albedo });
