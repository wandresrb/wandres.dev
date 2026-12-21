import * as THREE from 'three';

const frustum = new THREE.Frustum();
const proyeccion = new THREE.Matrix4();
const esfera = new THREE.Sphere();

function actualizarVisibilidad( objetos, camera ) {
  camera.updateMatrixWorld();
  proyeccion.multiplyMatrices( camera.projectionMatrix, camera.matrixWorldInverse );
  frustum.setFromProjectionMatrix( proyeccion, camera.coordinateSystem, camera.reversedDepth );

  for ( const obj of objetos ) {
    obj.geometry.computeBoundingSphere();
    esfera.copy( obj.geometry.boundingSphere ).applyMatrix4( obj.matrixWorld );
    const visible = frustum.intersectsSphere( esfera );

    // La decisión propia: no solo dibujar o no, sino cuánto trabajo hacer.
    obj.visible = visible;
    obj.userData.actualizarAnimacion = visible;
  }
}
