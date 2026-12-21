import * as THREE from 'three';

// Textura de superficie normal: trilineal, mipmaps, repeticion.
const suelo = new THREE.TextureLoader().load('/texturas/piedra.jpg');
suelo.colorSpace = THREE.SRGBColorSpace;
suelo.wrapS = suelo.wrapT = THREE.RepeatWrapping;
suelo.repeat.set(12, 12);
// minFilter y magFilter ya son los correctos por defecto.

// Arte de pixel: nada de suavizado, pero mipmaps para que no hierva de lejos.
const sprite = new THREE.TextureLoader().load('/texturas/sprite.png');
sprite.colorSpace = THREE.SRGBColorSpace;
sprite.magFilter = THREE.NearestFilter;
sprite.minFilter = THREE.NearestMipmapLinearFilter;

// Tabla de consulta: ni interpolacion ni mipmaps.
const rampa = new THREE.DataTexture(datos, datos.length, 1, THREE.RedFormat);
rampa.magFilter = THREE.NearestFilter;
rampa.minFilter = THREE.NearestFilter;
rampa.generateMipmaps = false;
rampa.needsUpdate = true;
