import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gltf = await new GLTFLoader().loadAsync( '/modelos/soldado.glb' );
scene.add( gltf.scene );

// El mixer se ata a la raiz sobre la que se van a resolver las pistas.
const mixer = new THREE.AnimationMixer( gltf.scene );

// clipAction devuelve la accion, creandola si no existe y
// reutilizandola si ya la habias pedido para el mismo clip y raiz.
const idle = mixer.clipAction( gltf.animations[ 0 ] );
idle.play();

const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  mixer.update( reloj.getDelta() );
  renderer.render( scene, camera );
} );
