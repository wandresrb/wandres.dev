mundo.forEachActiveRigidBody( ( cuerpo ) => {

	const registro = porHandle.get( cuerpo.handle );
	registro.capturarActual();

} );
