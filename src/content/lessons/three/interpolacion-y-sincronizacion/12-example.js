const dummy = new THREE.Object3D();

function sincronizarInstancias( alfa ) {

	for ( let i = 0; i < cuerpos.length; i ++ ) {

		const c = cuerpos[ i ];

		dummy.position.lerpVectors( c.posPrevia, c.posActual, alfa );
		dummy.quaternion.slerpQuaternions( c.rotPrevia, c.rotActual, alfa );
		dummy.updateMatrix();

		instancias.setMatrixAt( i, dummy.matrix );

	}

	instancias.instanceMatrix.needsUpdate = true;

}
