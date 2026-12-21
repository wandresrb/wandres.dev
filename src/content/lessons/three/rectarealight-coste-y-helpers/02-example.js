import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RectAreaLightHelper } from 'three/addons/helpers/RectAreaLightHelper.js';

// Una sola vez, antes de crear la primera RectAreaLight.
RectAreaLightUniformsLib.init();

const ventana = new THREE.RectAreaLight( 0xdce7ff, 8, 4, 2.5 );
ventana.position.set( -5, 3, 0 );
ventana.lookAt( 0, 1, 0 );
scene.add( ventana );

scene.add( new RectAreaLightHelper( ventana ) );
