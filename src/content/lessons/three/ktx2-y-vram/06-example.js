import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const ktx2 = new KTX2Loader()
  .setTranscoderPath('/jsm/libs/basis/')
  .detectSupport(renderer);

const gltf = new GLTFLoader().setPath('/modelos/');
gltf.setKTX2Loader(ktx2);

gltf.load('coche.glb', (resultado) => scene.add(resultado.scene));
