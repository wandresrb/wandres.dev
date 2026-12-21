import * as THREE from 'three';

function encuadrar( objeto, camera, controls, margen = 1.4 ) {
  const caja = new THREE.Box3().setFromObject( objeto );
  const esfera = caja.getBoundingSphere( new THREE.Sphere() );

  const fovVertical = THREE.MathUtils.degToRad( camera.fov );
  const fovHorizontal = 2 * Math.atan( Math.tan( fovVertical / 2 ) * camera.aspect );
  const fovMenor = Math.min( fovVertical, fovHorizontal );

  const distancia = ( esfera.radius * margen ) / Math.sin( fovMenor / 2 );

  const direccion = camera.position.clone().sub( controls.target ).normalize();
  controls.target.copy( esfera.center );
  camera.position.copy( esfera.center ).addScaledVector( direccion, distancia );
  camera.near = Math.max( distancia - esfera.radius * 2, 0.01 );
  camera.far = distancia + esfera.radius * 2;
  camera.updateProjectionMatrix();
  controls.update();
}
