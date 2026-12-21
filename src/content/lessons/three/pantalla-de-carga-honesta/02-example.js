import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gestor = new THREE.LoadingManager();

gestor.onStart = (url, cargados, total) => {
  console.log('empieza', url, cargados, 'de', total);
};

gestor.onProgress = (url, cargados, total) => {
  const fraccion = cargados / total;
  barra.style.setProperty('--avance', String(fraccion));
};

gestor.onLoad = () => {
  console.log('todo terminado');
};

gestor.onError = (url) => {
  console.warn('fallo al cargar', url);
};

const loader = new GLTFLoader(gestor);
loader.load('/modelos/escena.glb', (gltf) => scene.add(gltf.scene));
