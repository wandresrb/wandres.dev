import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';

await RAPIER.init();

// --- Mundo de render ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 60, innerWidth / innerHeight, 0.1, 100 );
camera.position.set( 6, 5, 8 );
camera.lookAt( 0, 1, 0 );

const renderer = new THREE.WebGLRenderer( { antialias: true } );
renderer.setSize( innerWidth, innerHeight );
renderer.setPixelRatio( Math.min( devicePixelRatio, 2 ) );
document.body.appendChild( renderer.domElement );

scene.add( new THREE.HemisphereLight( 0xffffff, 0x334455, 2 ) );

// --- Mundo de simulacion ---
const mundo = new RAPIER.World( { x: 0, y: - 9.81, z: 0 } );

// Suelo: un collider sin cuerpo asociado es implicitamente fijo.
mundo.createCollider( RAPIER.ColliderDesc.cuboid( 10, 0.1, 10 ) );

const sueloMalla = new THREE.Mesh(
	new THREE.BoxGeometry( 20, 0.2, 20 ),
	new THREE.MeshStandardMaterial( { color: 0x445566 } )
);
scene.add( sueloMalla );

// Caja que cae.
const cuerpo = mundo.createRigidBody(
	RAPIER.RigidBodyDesc.dynamic().setTranslation( 0, 6, 0 )
);
mundo.createCollider( RAPIER.ColliderDesc.cuboid( 0.5, 0.5, 0.5 ), cuerpo );

const cajaMalla = new THREE.Mesh(
	new THREE.BoxGeometry( 1, 1, 1 ),
	new THREE.MeshStandardMaterial( { color: 0xffaa33 } )
);
scene.add( cajaMalla );

// --- Bucle ---
renderer.setAnimationLoop( () => {

	mundo.step();

	const t = cuerpo.translation();
	const r = cuerpo.rotation();

	cajaMalla.position.set( t.x, t.y, t.z );
	cajaMalla.quaternion.set( r.x, r.y, r.z, r.w );

	renderer.render( scene, camera );

} );
