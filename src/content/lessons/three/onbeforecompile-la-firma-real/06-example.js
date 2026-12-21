import * as THREE from 'three';

const uTime = { value: 0 };

const material = new THREE.MeshStandardMaterial( {
  color: 0x88aaff,
  roughness: 0.35,
  metalness: 0.1
} );

material.onBeforeCompile = ( shader ) => {

  // 1. El uniform entra en el mapa que usara el programa.
  shader.uniforms.uTime = uTime;

  // 2. Declaracion: justo detras del primer include del vertex shader.
  shader.vertexShader = shader.vertexShader.replace(
    '#include <common>',
    `#include <common>
     uniform float uTime;`
  );

  // 3. Modificacion: despues de begin_vertex, que es quien declara "transformed".
  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
     transformed.y += sin( transformed.x * 3.0 + uTime ) * 0.15;`
  );

};

const malla = new THREE.Mesh(
  new THREE.PlaneGeometry( 4, 4, 128, 128 ),
  material
);

function animar( ms ) {
  uTime.value = ms * 0.001;
  renderer.render( escena, camara );
  requestAnimationFrame( animar );
}
requestAnimationFrame( animar );
