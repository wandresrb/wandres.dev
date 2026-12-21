import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const controls = new PointerLockControls( camera, renderer.domElement );
controls.pointerSpeed = 1.0;            // multiplicador de sensibilidad
controls.minPolarAngle = 0;             // límite de cabeceo hacia arriba
controls.maxPolarAngle = Math.PI;       // y hacia abajo
// controls.isLocked es de solo lectura
