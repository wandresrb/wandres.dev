import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);

const loader = new GLTFLoader();
const gltf = await loader.loadAsync('/modelos/nivel.glb');

// Compila los programas de este subarbol contra esta escena y esta camara,
// resolviendo cuando el driver ha terminado. No bloquea el hilo.
await renderer.compileAsync(gltf.scene, camera, scene);

// Solo ahora el objeto entra en el grafo: su primer render ya no compila nada
scene.add(gltf.scene);
