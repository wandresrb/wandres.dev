// Version simplificada de lo que ocurre en Raycaster.
function intersect( object, raycaster, intersects, recursive ) {

	let propagar = true;

	if ( object.layers.test( raycaster.layers ) ) {

		const resultado = object.raycast( raycaster, intersects );

		if ( resultado === false ) propagar = false;

	}

	if ( propagar && recursive ) {

		for ( const hijo of object.children ) {

			intersect( hijo, raycaster, intersects, true );

		}

	}

}
