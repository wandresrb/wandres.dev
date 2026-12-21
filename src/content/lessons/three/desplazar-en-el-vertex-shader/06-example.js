import * as THREE from 'three';

const geometria = new THREE.PlaneGeometry( 10, 10, 200, 200 );
geometria.rotateX( - Math.PI / 2 );

const material = new THREE.MeshStandardMaterial( { color: 0x89b4fa, roughness: 0.35 } );

material.onBeforeCompile = ( shader ) => {
  shader.uniforms.uTiempo = { value: 0 };
  shader.uniforms.uAmplitud = { value: 0.6 };

  shader.vertexShader = shader.vertexShader
    .replace( '#include <common>', `
      #include <common>
      uniform float uTiempo;
      uniform float uAmplitud;

      float altura( vec2 p ) {
        return sin( p.x * 0.6 + uTiempo ) * cos( p.y * 0.4 - uTiempo * 0.7 ) * uAmplitud;
      }
    ` )
    .replace( '#include <begin_vertex>', `
      #include <begin_vertex>
      transformed.y += altura( transformed.xz );
    ` );

  material.userData.shader = shader;   // para poder tocar los uniforms después
};

const malla = new THREE.Mesh( geometria, material );
malla.frustumCulled = false;   // la esfera envolvente no sabe del desplazamiento
scene.add( malla );

const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const s = material.userData.shader;
  if ( s ) s.uniforms.uTiempo.value = reloj.getElapsed();
  renderer.render( scene, camera );
} );
