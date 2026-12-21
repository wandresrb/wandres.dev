import * as THREE from 'three';

function fovHorizontal( camera ) {
  const vertical = THREE.MathUtils.degToRad( camera.fov );
  const horizontal = 2 * Math.atan( Math.tan( vertical / 2 ) * camera.aspect );
  return THREE.MathUtils.radToDeg( horizontal );
}
