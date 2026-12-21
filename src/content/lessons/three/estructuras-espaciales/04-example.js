import { Octree } from 'three/addons/math/Octree.js';
import { Capsule } from 'three/addons/math/Capsule.js';

const octree = new Octree();

// Recorre la jerarquia, convierte cada malla en triangulos en espacio de mundo
// y construye el arbol. Hazlo una vez, tras cargar el nivel.
octree.fromGraphNode( escenario );

// Colision de un personaje modelado como capsula.
const colisionador = new Capsule(
	new THREE.Vector3( 0, 0.35, 0 ),
	new THREE.Vector3( 0, 1.65, 0 ),
	0.35
);

const resultado = octree.capsuleIntersect( colisionador );

if ( resultado ) {

	// resultado.normal y resultado.depth describen como salir del solido.
	colisionador.translate( resultado.normal.multiplyScalar( resultado.depth ) );

}
