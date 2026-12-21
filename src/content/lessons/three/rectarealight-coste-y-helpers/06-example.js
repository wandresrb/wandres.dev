import * as THREE from 'three';
import { RectAreaLightHelper } from 'three/addons/helpers/RectAreaLightHelper.js';

const helpers = [
  new THREE.DirectionalLightHelper( sol, 2 ),      // plano + linea de direccion
  new THREE.PointLightHelper( bombilla, 0.3 ),     // esfera de alambre
  new THREE.SpotLightHelper( foco ),               // cono de alambre
  new THREE.HemisphereLightHelper( hemi, 1 ),      // octaedro con los dos colores
  new RectAreaLightHelper( ventana ),              // rectangulo emisor
];
helpers.forEach( ( h ) => scene.add( h ) );

// SpotLightHelper y DirectionalLightHelper NO se actualizan solos.
function animate() {
  foco.position.x = Math.sin( performance.now() * 0.001 ) * 4;
  helpers.forEach( ( h ) => h.update && h.update() );
  renderer.render( scene, camera );
}
