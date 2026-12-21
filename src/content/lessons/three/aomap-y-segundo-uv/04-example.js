import * as THREE from 'three';

const geometria = new THREE.BoxGeometry(1, 1, 1);

// El segundo juego, aqui simplemente una copia del primero.
// En produccion vendria del desenvolvido de lightmap del modelo.
geometria.setAttribute('uv1', geometria.attributes.uv.clone());

const oclusion = new THREE.TextureLoader().load('/texturas/caja_ao.png');
oclusion.channel = 1;         // usa uv1

const material = new THREE.MeshStandardMaterial({
  map: color,
  aoMap: oclusion,
  aoMapIntensity: 1.0
});
