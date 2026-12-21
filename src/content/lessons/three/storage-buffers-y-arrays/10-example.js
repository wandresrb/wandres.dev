import { struct, Fn, instanceIndex, instancedArray, vec3, float } from 'three/tsl';

const Particula = struct( {
	posicion: 'vec3',
	velocidad: 'vec3',
	vida: 'float'
}, 'Particula' );

const particulas = instancedArray( total, Particula );

const actualizar = Fn( () => {

	const p = particulas.element( instanceIndex );

	p.get( 'velocidad' ).addAssign( vec3( 0, - 0.0098, 0 ) );
	p.get( 'posicion' ).addAssign( p.get( 'velocidad' ) );
	p.get( 'vida' ).subAssign( float( 0.016 ) );

} )().compute( total );
