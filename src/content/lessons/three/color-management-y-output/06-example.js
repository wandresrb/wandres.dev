import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;      // defecto, explicito por claridad
renderer.toneMapping = THREE.ACESFilmicToneMapping;    // este NO es el defecto
renderer.toneMappingExposure = 1.0;

const loader = new THREE.TextureLoader();

const albedo = loader.load('/tex/color.jpg');
albedo.colorSpace = THREE.SRGBColorSpace;              // color

const normales = loader.load('/tex/normal.png');       // dato: nada
const rugosidad = loader.load('/tex/rough.png');       // dato: nada
