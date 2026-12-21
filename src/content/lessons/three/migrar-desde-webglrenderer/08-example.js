import * as THREE from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const renderer = new THREE.WebGPURenderer( { antialias: true } );
renderer.setPixelRatio( Math.min( devicePixelRatio, 2 ) );
renderer.setSize( innerWidth, innerHeight );
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
document.body.appendChild( renderer.domElement );

const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera( 50, innerWidth / innerHeight, 0.1, 200 );
camara.position.set( 4, 2, 6 );

const controles = new OrbitControls( camara, renderer.domElement );
controles.enableDamping = true;

const sol = new THREE.DirectionalLight( 0xffffff, 3 );
sol.position.set( 5, 8, 3 );
sol.castShadow = true;
escena.add( sol, new THREE.HemisphereLight( 0x99bbff, 0x221100, 0.5 ) );

new GLTFLoader().load( '/modelo.glb', ( gltf ) => {
  gltf.scene.traverse( ( o ) => { if ( o.isMesh ) o.castShadow = o.receiveShadow = true; } );
  escena.add( gltf.scene );
} );

addEventListener( 'resize', () => {
  renderer.setSize( innerWidth, innerHeight );
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
} );

renderer.setAnimationLoop( () => {
  controles.update();
  renderer.render( escena, camara );
} );
