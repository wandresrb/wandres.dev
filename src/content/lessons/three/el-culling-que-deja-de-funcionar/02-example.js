// Frustum.intersectsObject en r184
if ( object.boundingSphere !== undefined ) {
  if ( object.boundingSphere === null ) object.computeBoundingSphere();
  esfera.copy( object.boundingSphere ).applyMatrix4( object.matrixWorld );
} else {
  // ...usa geometry.boundingSphere
}
return this.intersectsSphere( esfera );
