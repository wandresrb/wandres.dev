import * as THREE from 'three';

const N = 5000;

const malla = new THREE.InstancedMesh(
  new THREE.BoxGeometry( 0.2, 0.2, 0.2 ),
  new THREE.MeshStandardMaterial( { color: 0x89b4fa, roughness: 0.4 } ),
  N
);
malla.instanceMatrix.setUsage( THREE.DynamicDrawUsage );
scene.add( malla );

// Las posiciones base, calculadas una vez.
const base = new Float32Array( N * 3 );
for ( let i = 0; i < N * 3; i ++ ) base[ i ] = ( Math.random() - 0.5 ) * 30;

const aux = new THREE.Object3D();
const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const t = reloj.getElapsed();

  for ( let i = 0; i < N; i ++ ) {
    const x = base[ i * 3 + 0 ];
    const y = base[ i * 3 + 1 ];
    const z = base[ i * 3 + 2 ];

    aux.position.set( x, y + Math.sin( t + x * 0.3 ) * 0.6, z );
    aux.rotation.set( t * 0.3 + x, t * 0.2 + z, 0 );
    aux.updateMatrix();
    malla.setMatrixAt( i, aux.matrix );
  }

  malla.instanceMatrix.needsUpdate = true;
  renderer.render( scene, camera );
} );
