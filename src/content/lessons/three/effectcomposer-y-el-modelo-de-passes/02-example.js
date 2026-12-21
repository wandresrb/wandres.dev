import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass }     from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass }     from 'three/addons/postprocessing/OutputPass.js';

const renderer = new THREE.WebGLRenderer( { antialias: false } );
renderer.setPixelRatio( Math.min( devicePixelRatio, 2 ) );
renderer.setSize( innerWidth, innerHeight );
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const composer = new EffectComposer( renderer );
composer.setPixelRatio( renderer.getPixelRatio() );
composer.setSize( innerWidth, innerHeight );

composer.addPass( new RenderPass( escena, camara ) );
composer.addPass( new OutputPass() );

renderer.setAnimationLoop( () => {
  composer.render();          // en lugar de renderer.render( escena, camara )
} );

addEventListener( 'resize', () => {
  renderer.setSize( innerWidth, innerHeight );
  composer.setSize( innerWidth, innerHeight );
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
} );
