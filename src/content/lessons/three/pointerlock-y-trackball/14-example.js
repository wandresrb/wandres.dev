import { TrackballControls } from 'three/addons/controls/TrackballControls.js';

const controls = new TrackballControls( camera, renderer.domElement );
controls.rotateSpeed = 1.0;
controls.zoomSpeed = 1.2;
controls.panSpeed = 0.3;
controls.staticMoving = false;          // con inercia
controls.dynamicDampingFactor = 0.2;    // cuánta inercia
controls.minDistance = 2;
controls.maxDistance = 50;
