import * as THREE from 'three';

const suelo = new THREE.TextureLoader().load('/texturas/parquet.jpg');
suelo.colorSpace = THREE.SRGBColorSpace;
suelo.wrapS = THREE.RepeatWrapping;   // obligatorio antes de repetir
suelo.wrapT = THREE.RepeatWrapping;
suelo.repeat.set(8, 8);
