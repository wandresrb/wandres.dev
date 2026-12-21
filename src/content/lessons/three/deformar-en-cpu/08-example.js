import * as THREE from 'three';

const geometria = new THREE.PlaneGeometry( 10, 10, 64, 64 );
geometria.rotateX( - Math.PI / 2 );   // el plano nace mirando a +Z

const pos = geometria.getAttribute( 'position' );
pos.setUsage( THREE.DynamicDrawUsage );

// La pose de reposo. Sin esto, la deformación se acumula.
const reposo = new Float32Array( pos.array );

const malla = new THREE.Mesh(
  geometria,
  new THREE.MeshStandardMaterial( { color: 0x89b4fa, roughness: 0.4 } )
);
scene.add( malla );

const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const t = reloj.getElapsed();

  for ( let i = 0; i < pos.count; i ++ ) {
    const x = reposo[ i * 3 + 0 ];
    const z = reposo[ i * 3 + 2 ];
    pos.setY( i, Math.sin( x * 0.6 + t ) * Math.cos( z * 0.4 - t * 0.7 ) * 0.6 );
  }

  pos.needsUpdate = true;
  geometria.computeVertexNormals();
  geometria.computeBoundingSphere();

  renderer.render( scene, camera );
} );
