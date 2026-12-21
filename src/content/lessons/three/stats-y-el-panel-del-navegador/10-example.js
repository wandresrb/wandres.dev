function animate() {

	performance.mark( 'inicio-logica' );
	actualizarMundo();
	performance.mark( 'fin-logica' );
	performance.measure( 'logica', 'inicio-logica', 'fin-logica' );

	performance.mark( 'inicio-render' );
	renderer.render( scene, camera );
	performance.mark( 'fin-render' );
	performance.measure( 'render', 'inicio-render', 'fin-render' );

}
