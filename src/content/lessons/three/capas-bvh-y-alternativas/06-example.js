const _esfera = new THREE.Sphere();
const _punto = new THREE.Vector3();

modelo.raycast = function ( raycaster, intersects ) {

	if ( this.geometry.boundingSphere === null ) this.geometry.computeBoundingSphere();

	_esfera.copy( this.geometry.boundingSphere ).applyMatrix4( this.matrixWorld );

	if ( raycaster.ray.intersectSphere( _esfera, _punto ) === null ) return;

	const d = raycaster.ray.origin.distanceTo( _punto );

	if ( d < raycaster.near || d > raycaster.far ) return;

	intersects.push( {
		distance: d,
		point: _punto.clone(),
		object: this
	} );

};
