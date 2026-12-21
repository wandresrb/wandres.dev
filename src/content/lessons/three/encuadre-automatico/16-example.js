import CameraControls from 'camera-controls';
import * as THREE from 'three';

CameraControls.install( { THREE } );

const controls = new CameraControls( camara, renderer.domElement );

// Acepta un Box3 o directamente un Object3D.
await controls.fitToBox( modelo, true, {
	paddingLeft: 0.5,
	paddingRight: 0.5,
	paddingTop: 0.2,
	paddingBottom: 0.2,
	cover: false
} );
