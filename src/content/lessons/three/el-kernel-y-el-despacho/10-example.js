import { Fn, If, Loop, instanceIndex, float, int } from 'three/tsl';

const kernel = Fn( () => {

	const v = valores.element( instanceIndex );

	If( v.greaterThan( 1 ), () => {

		v.assign( float( 1 ) );

	} ).ElseIf( v.lessThan( 0 ), () => {

		v.assign( float( 0 ) );

	} ).Else( () => {

		v.mulAssign( float( 0.99 ) );

	} );

	// Bucle de 8 iteraciones con indice disponible.
	Loop( { start: int( 0 ), end: int( 8 ) }, ( { i } ) => {

		v.addAssign( float( i ).mul( 0.001 ) );

	} );

} )().compute( total );
