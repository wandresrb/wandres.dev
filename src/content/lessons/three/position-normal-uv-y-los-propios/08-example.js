import * as THREE from 'three';

const geometria = new THREE.IcosahedronGeometry( 1, 5 );
const n = geometria.attributes.position.count;

const semilla = new Float32Array( n );
for ( let i = 0; i < n; i ++ ) semilla[ i ] = Math.random();
geometria.setAttribute( 'aSemilla', new THREE.BufferAttribute( semilla, 1 ) );

const material = new THREE.MeshStandardMaterial( { color: 0x88aaff, roughness: 0.35 } );

material.onBeforeCompile = ( shader ) => {
  shader.uniforms.uTiempo = { value: 0 };

  shader.vertexShader = shader.vertexShader
    .replace( '#include <common>', `
      #include <common>
      attribute float aSemilla;
      uniform float uTiempo;
    ` )
    .replace( '#include <begin_vertex>', `
      #include <begin_vertex>
      transformed += normal * sin( uTiempo + aSemilla * 6.2831853 ) * 0.04;
    ` );

  material.userData.shader = shader;   // para poder tocar el uniform después
};

const malla = new THREE.Mesh( geometria, material );
scene.add( malla );

const reloj = new THREE.Timer();
reloj.connect( document );
renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const s = material.userData.shader;
  if ( s ) s.uniforms.uTiempo.value = reloj.getElapsed();
  renderer.render( scene, camera );
} );
