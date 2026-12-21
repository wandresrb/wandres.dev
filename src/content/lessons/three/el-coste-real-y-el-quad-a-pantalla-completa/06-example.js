import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const renderer = new THREE.WebGLRenderer( { antialias: false } );
renderer.setPixelRatio( Math.min( devicePixelRatio, 2 ) );
renderer.setSize( innerWidth, innerHeight );
document.body.appendChild( renderer.domElement );

const escena = new THREE.Scene();

// La camara existe para que OrbitControls la mueva; el shader lee sus matrices.
const camara = new THREE.PerspectiveCamera( 50, innerWidth / innerHeight, 0.1, 100 );
camara.position.set( 3, 2, 5 );

const controles = new OrbitControls( camara, renderer.domElement );
controles.enableDamping = true;

const material = new THREE.RawShaderMaterial( {
  glslVersion: THREE.GLSL3,
  vertexShader: vs,
  fragmentShader: fs,
  uniforms: {
    uCamPos:      { value: new THREE.Vector3() },
    uCamMundo:    { value: new THREE.Matrix4() },
    uTanFovMedio: { value: 0 },
    uAspecto:     { value: 1 },
    uTiempo:      { value: 0 }
  },
  depthTest: false,
  depthWrite: false
} );

const pantalla = new THREE.Mesh( geometria, material );
pantalla.frustumCulled = false;   // imprescindible: su bounding box no significa nada
escena.add( pantalla );

function redimensionar() {
  renderer.setSize( innerWidth, innerHeight );
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  material.uniforms.uAspecto.value = camara.aspect;
}
addEventListener( 'resize', redimensionar );
redimensionar();

renderer.setAnimationLoop( ( ms ) => {

  controles.update();

  const u = material.uniforms;
  u.uTiempo.value = ms * 0.001;
  u.uCamPos.value.copy( camara.position );
  u.uCamMundo.value.copy( camara.matrixWorld );
  u.uTanFovMedio.value = Math.tan( THREE.MathUtils.degToRad( camara.fov ) * 0.5 );

  renderer.render( escena, camara );

} );
