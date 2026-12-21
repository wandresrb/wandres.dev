import * as THREE from 'three';

const alturaVisible = 10;   // cuántas unidades de mundo caben en vertical
let aspecto = window.innerWidth / window.innerHeight;

const camera = new THREE.OrthographicCamera(
  - alturaVisible * aspecto / 2,
    alturaVisible * aspecto / 2,
    alturaVisible / 2,
  - alturaVisible / 2,
  0.1,
  100
);

addEventListener( 'resize', () => {
  aspecto = window.innerWidth / window.innerHeight;
  camera.left = - alturaVisible * aspecto / 2;
  camera.right = alturaVisible * aspecto / 2;
  camera.updateProjectionMatrix();
  renderer.setSize( window.innerWidth, window.innerHeight );
} );
