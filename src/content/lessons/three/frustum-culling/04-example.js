// De Frustum.js, simplificado.
if ( geometry.boundingSphere === null ) geometry.computeBoundingSphere();

esfera.copy( geometry.boundingSphere ).applyMatrix4( objeto.matrixWorld );

return frustum.intersectsSphere( esfera );
