import * as THREE from 'three';

const geometria = new THREE.PlaneGeometry( 4, 4, 32, 32 );
const base = geometria.getAttribute( 'position' );

// Objetivo 1: una cúpula.
const cupula = new Float32Array( base.array );
for ( let i = 0; i < base.count; i ++ ) {
  const r = Math.hypot( base.getX( i ), base.getY( i ) );
  cupula[ i * 3 + 2 ] = Math.max( 0, Math.cos( r * 0.6 ) ) * 1.5;
}

// Objetivo 2: una onda.
const onda = new Float32Array( base.array );
for ( let i = 0; i < base.count; i ++ ) {
  onda[ i * 3 + 2 ] = Math.sin( base.getX( i ) * 1.5 ) * 0.8;
}

const attrCupula = new THREE.Float32BufferAttribute( cupula, 3 );
attrCupula.name = 'cupula';

const attrOnda = new THREE.Float32BufferAttribute( onda, 3 );
attrOnda.name = 'onda';

geometria.morphAttributes.position = [ attrCupula, attrOnda ];
geometria.morphTargetsRelative = false;   // posiciones absolutas

const malla = new THREE.Mesh(
  geometria,
  new THREE.MeshStandardMaterial( { color: 0xa6e3a1, side: THREE.DoubleSide } )
);
scene.add( malla );

console.log( malla.morphTargetDictionary );   // { cupula: 0, onda: 1 }

const reloj = new THREE.Timer();
reloj.connect( document );
const iCupula = malla.morphTargetDictionary.cupula;
const iOnda = malla.morphTargetDictionary.onda;

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const t = reloj.getElapsed();
  malla.morphTargetInfluences[ iCupula ] = ( Math.sin( t ) + 1 ) / 2;
  malla.morphTargetInfluences[ iOnda ] = ( Math.cos( t * 0.7 ) + 1 ) / 2;
  renderer.render( scene, camera );
} );
