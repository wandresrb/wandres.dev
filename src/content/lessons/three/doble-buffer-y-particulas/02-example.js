// Cada hilo toca solo su indice: seguro en sitio.
const integrar = Fn( () => {

	const p = posiciones.element( instanceIndex );
	const v = velocidades.element( instanceIndex );

	v.addAssign( vec3( 0, gravedad, 0 ) );
	p.addAssign( v );

} )().compute( total );
