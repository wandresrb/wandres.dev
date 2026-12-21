import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';

const ruido = new SimplexNoise();

// Ruido 2D: primer eje el tiempo, segundo eje una semilla por canal.
const valor = ruido.noise( tiempo * frecuencia, semilla );
