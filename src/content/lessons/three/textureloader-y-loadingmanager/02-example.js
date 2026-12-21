import * as THREE from 'three';

const loader = new THREE.TextureLoader();

// Forma clasica: devuelve la textura inmediatamente, ya rellenada o no.
const ladrillo = loader.load(
  '/texturas/ladrillo.jpg',
  (textura) => { console.log('lista', textura.image.width); },
  undefined,                       // onProgress: no se usa aqui
  (error) => { console.error('fallo la carga', error); }
);

// El material se puede crear ya, aunque la imagen no haya llegado.
const material = new THREE.MeshStandardMaterial({ map: ladrillo });
