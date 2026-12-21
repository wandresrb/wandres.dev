const colisionadores = [];
const visuales = [];

gltf.scene.traverse( ( o ) => {

	if ( ! o.isMesh ) return;

	if ( o.name.endsWith( '_col' ) ) {

		colisionadores.push( o );
		o.visible = false;          // no se dibuja, solo colisiona

	} else {

		visuales.push( o );

	}

} );
