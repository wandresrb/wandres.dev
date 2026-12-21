import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const ktx2 = new KTX2Loader()
  .setTranscoderPath('/basis/')        // los ficheros del transcodificador
  .detectSupport(renderer);            // consulta que formatos soporta la GPU

const loader = new GLTFLoader();
loader.setKTX2Loader(ktx2);

const gltf = await loader.loadAsync('/modelos/escena.glb');
