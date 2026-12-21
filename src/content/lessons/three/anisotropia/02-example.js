import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });

const maximo = renderer.capabilities.getMaxAnisotropy();
console.log('anisotropia maxima soportada:', maximo);

const suelo = new THREE.TextureLoader().load('/texturas/parquet.jpg');
suelo.colorSpace = THREE.SRGBColorSpace;
suelo.wrapS = suelo.wrapT = THREE.RepeatWrapping;
suelo.repeat.set(16, 16);
suelo.anisotropy = Math.min(8, Math.max(1, maximo));
