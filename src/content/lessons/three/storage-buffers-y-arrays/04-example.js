import { Fn, instanceIndex, vec3, float } from 'three/tsl';

const inicializar = Fn( () => {

	const p = posiciones.element( instanceIndex );

	// Asignacion por componente: la forma mas legible.
	p.x = float( instanceIndex ).mod( 100 ).sub( 50 );
	p.y = float( 0 );
	p.z = float( instanceIndex ).div( 100 ).sub( 50 );

} )().compute( total );
