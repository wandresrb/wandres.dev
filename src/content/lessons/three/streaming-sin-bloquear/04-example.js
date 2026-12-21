function descargar( k, trozo ) {

	scene.remove( trozo.grupo );

	trozo.grupo.traverse( ( o ) => {

		if ( o.isMesh ) {

			o.geometry.dispose();

			// Los materiales pueden estar compartidos: solo si son exclusivos.
			if ( trozo.materialesPropios ) {

				const mats = Array.isArray( o.material ) ? o.material : [ o.material ];
				for ( const m of mats ) m.dispose();

			}

		}

	} );

	cargados.delete( k );

}
