import * as THREE from 'three/webgpu';
import { Fn, instancedArray, instanceIndex, uniform, vec3, float, If } from 'three/tsl';

const total = 200000;

const posiciones = instancedArray( total, 'vec3' );
const velocidades = instancedArray( total, 'vec3' );

const gravedad = uniform( - 0.0098 );
const rebote = uniform( 0.8 );

const actualizar = Fn( () => {

	const p = posiciones.element( instanceIndex );
	const v = velocidades.element( instanceIndex );

	// Variable local real: se calcula una vez y se reutiliza.
	const nuevaY = p.y.add( v.y ).toVar();

	v.addAssign( vec3( 0, gravedad, 0 ) );
	p.addAssign( v );

	If( p.y.lessThan( 0 ), () => {

		p.y = float( 0 );
		v.y = v.y.negate().mul( rebote );

	} );

} )().compute( total );
