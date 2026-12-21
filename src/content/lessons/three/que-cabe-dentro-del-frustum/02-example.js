// Reconstrucción fiel de lo que hace Frustum.intersectsObject en r184.
if ( object.boundingSphere !== undefined ) {
  if ( object.boundingSphere === null ) object.computeBoundingSphere();
  esfera.copy( object.boundingSphere ).applyMatrix4( object.matrixWorld );
} else {
  const geometry = object.geometry;
  if ( geometry.boundingSphere === null ) geometry.computeBoundingSphere();
  esfera.copy( geometry.boundingSphere ).applyMatrix4( object.matrixWorld );
}
return this.intersectsSphere( esfera );
