import * as THREE from 'three';

const geometria = new THREE.PlaneGeometry( 10, 10, 200, 200 );
geometria.rotateX( - Math.PI / 2 );

const uniforms = {
  uTiempo: { value: 0 },
  uAmplitud: { value: 0.6 }
};

const material = new THREE.MeshStandardMaterial( { color: 0x89b4fa, roughness: 0.3 } );

material.onBeforeCompile = ( shader ) => {
  shader.uniforms.uTiempo = uniforms.uTiempo;
  shader.uniforms.uAmplitud = uniforms.uAmplitud;

  shader.vertexShader = shader.vertexShader
    .replace( '#include <common>', `
      #include <common>
      uniform float uTiempo;
      uniform float uAmplitud;

      float altura( vec2 p ) {
        return sin( p.x * 0.6 + uTiempo ) * cos( p.y * 0.4 - uTiempo * 0.7 ) * uAmplitud;
      }

      vec3 desplazado( vec3 p ) {
        p.y += altura( p.xz );
        return p;
      }
    ` )
    .replace( '#include <beginnormal_vertex>', `
      #include <beginnormal_vertex>
      {
        float e = 0.05;
        vec3 a = desplazado( position );
        vec3 b = desplazado( position + vec3( e, 0.0, 0.0 ) );
        vec3 c = desplazado( position + vec3( 0.0, 0.0, e ) );
        objectNormal = normalize( cross( c - a, b - a ) );
      }
    ` )
    .replace( '#include <begin_vertex>', `
      #include <begin_vertex>
      transformed = desplazado( transformed );
    ` );
};

material.customProgramCacheKey = () => 'ola-con-normales-v1';

const malla = new THREE.Mesh( geometria, material );
malla.frustumCulled = false;
scene.add( malla );

const reloj = new THREE.Timer();
reloj.connect( document );
renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  uniforms.uTiempo.value = reloj.getElapsed();
  renderer.render( scene, camera );
} );
