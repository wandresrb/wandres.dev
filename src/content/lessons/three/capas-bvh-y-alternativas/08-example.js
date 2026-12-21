import * as THREE from 'three';
import {
	computeBoundsTree,
	disposeBoundsTree,
	acceleratedRaycast
} from 'three-mesh-bvh';

// Parchear los prototipos una sola vez, al arrancar.
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

// Construir el arbol de las geometrias que lo necesiten.
modelo.traverse( ( o ) => {

	if ( o.isMesh ) o.geometry.computeBoundsTree();

} );

// Y el interruptor que mas rinde:
raycaster.firstHitOnly = true;
