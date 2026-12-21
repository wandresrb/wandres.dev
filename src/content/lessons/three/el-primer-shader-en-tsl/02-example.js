import * as THREE from 'three/webgpu';
import {
  color, mix, sin, time, uniform, positionLocal, normalLocal
} from 'three/tsl';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const renderer = new THREE.WebGPURenderer( { antialias: true } );
renderer.setPixelRatio( Math.min( devicePixelRatio, 2 ) );
renderer.setSize( innerWidth, innerHeight );
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild( renderer.domElement );

const escena = new THREE.Scene();
escena.background = new THREE.Color( 0x0b0d14 );

const camara = new THREE.PerspectiveCamera( 45, innerWidth / innerHeight, 0.1, 100 );
camara.position.set( 0, 1.5, 5 );

const controles = new OrbitControls( camara, renderer.domElement );
controles.enableDamping = true;

escena.add( new THREE.HemisphereLight( 0x99bbff, 0x221100, 0.6 ) );

const sol = new THREE.DirectionalLight( 0xffffff, 2.5 );
sol.position.set( 3, 5, 2 );
escena.add( sol );

// --- El material ---

const uAmplitud = uniform( 0.12 );

const material = new THREE.MeshStandardNodeMaterial( {
  roughness: 0.35,
  metalness: 0.1
} );

// Color: dos tonos mezclados por una onda que recorre la geometria.
const onda = sin( positionLocal.x.mul( 4 ).add( time.mul( 1.5 ) ) ).mul( 0.5 ).add( 0.5 );
material.colorNode = mix( color( 0x1f4fd8 ), color( 0xff7a3d ), onda );

// Vertices: desplazamiento a lo largo de la normal, con la misma onda.
material.positionNode = positionLocal.add( normalLocal.mul( onda ).mul( uAmplitud ) );

const malla = new THREE.Mesh(
  new THREE.SphereGeometry( 1.2, 128, 128 ),
  material
);
escena.add( malla );

// --- Bucle ---

function redimensionar() {
  renderer.setSize( innerWidth, innerHeight );
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
}
addEventListener( 'resize', redimensionar );

renderer.setAnimationLoop( () => {
  controles.update();
  renderer.render( escena, camara );
} );
