import * as THREE from 'three';

const N = 100000;

const geometria = new THREE.BoxGeometry( 0.15, 0.15, 0.15 );

// Un flotante por instancia: la fase de su oscilación.
const fases = new Float32Array( N );
for ( let i = 0; i < N; i ++ ) fases[ i ] = Math.random() * Math.PI * 2;
geometria.setAttribute( 'aFase', new THREE.InstancedBufferAttribute( fases, 1 ) );

const uniforms = { uTiempo: { value: 0 } };
const material = new THREE.MeshStandardMaterial( { roughness: 0.4 } );

material.onBeforeCompile = ( shader ) => {
  shader.uniforms.uTiempo = uniforms.uTiempo;

  shader.vertexShader = shader.vertexShader
    .replace( '#include <common>', `
      #include <common>
      attribute float aFase;
      uniform float uTiempo;
    ` )
    .replace( '#include <begin_vertex>', `
      #include <begin_vertex>
      transformed.y += sin( uTiempo * 1.5 + aFase ) * 0.5;
    ` );
};
material.customProgramCacheKey = () => 'instancias-onda-v1';

const malla = new THREE.InstancedMesh( geometria, material, N );

const aux = new THREE.Object3D();
const color = new THREE.Color();

for ( let i = 0; i < N; i ++ ) {
  aux.position.set(
    ( Math.random() - 0.5 ) * 80,
    ( Math.random() - 0.5 ) * 20,
    ( Math.random() - 0.5 ) * 80
  );
  aux.updateMatrix();
  malla.setMatrixAt( i, aux.matrix );
  malla.setColorAt( i, color.setHSL( ( i % 360 ) / 360, 0.6, 0.55 ) );
}

malla.instanceMatrix.needsUpdate = true;
malla.instanceColor.needsUpdate = true;
malla.frustumCulled = false;   // la esfera envolvente no describe el desplazamiento

scene.add( malla );

const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  uniforms.uTiempo.value = reloj.getElapsed();   // un flotante por frame, y ya está
  renderer.render( scene, camera );
} );
