import * as THREE from 'three';

const luz = new THREE.DirectionalLight( 0xffffff, 3 );
luz.position.set( 10, 20, 10 );
luz.castShadow = true;

const c = luz.shadow.camera;   // es una OrthographicCamera
c.left = - 30;
c.right = 30;
c.top = 30;
c.bottom = - 30;
c.near = 1;
c.far = 80;
c.updateProjectionMatrix();

luz.shadow.mapSize.set( 2048, 2048 );   // por defecto 512 x 512
luz.shadow.bias = - 0.0005;
luz.shadow.normalBias = 0.02;

scene.add( luz );
scene.add( new THREE.CameraHelper( c ) );   // dibuja la caja: úsalo siempre al ajustar
