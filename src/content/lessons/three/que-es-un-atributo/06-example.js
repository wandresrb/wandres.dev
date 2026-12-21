import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer( { antialias: true } );
renderer.setSize( innerWidth, innerHeight );
document.body.appendChild( renderer.domElement );

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 50, innerWidth / innerHeight, 0.1, 10 );
camera.position.z = 2;

const geometria = new THREE.BufferGeometry();

// Tres vértices, tres componentes cada uno: x, y, z.
const posiciones = new Float32Array( [
   0.0,  0.6, 0.0,
  -0.6, -0.4, 0.0,
   0.6, -0.4, 0.0
] );
geometria.setAttribute( 'position', new THREE.BufferAttribute( posiciones, 3 ) );

// Un atributo propio: un escalar por vértice, itemSize 1.
const intensidad = new Float32Array( [ 1.0, 0.15, 0.5 ] );
geometria.setAttribute( 'aIntensidad', new THREE.BufferAttribute( intensidad, 1 ) );

const material = new THREE.ShaderMaterial( {
  vertexShader: `
    attribute float aIntensidad;
    varying float vIntensidad;
    void main() {
      vIntensidad = aIntensidad;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }
  `,
  fragmentShader: `
    varying float vIntensidad;
    void main() {
      gl_FragColor = vec4( vec3( vIntensidad ), 1.0 );
    }
  `
} );

scene.add( new THREE.Mesh( geometria, material ) );
renderer.setAnimationLoop( () => renderer.render( scene, camera ) );
