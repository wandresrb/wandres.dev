import { FlyControls } from 'three/addons/controls/FlyControls.js';

const controls = new FlyControls( camera, renderer.domElement );
controls.movementSpeed = 10;    // unidades por segundo
controls.rollSpeed = 0.5;       // radianes por segundo
controls.dragToLook = true;     // mirar solo mientras se arrastra
controls.autoForward = false;   // avanzar siempre sin pulsar nada
