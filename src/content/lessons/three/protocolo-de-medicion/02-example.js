import { MathUtils } from 'three';

// 1. Aleatoriedad reproducible.
MathUtils.seededRandom( 12345 );

function aleatorio() {

	return MathUtils.seededRandom();

}

// 2. Recorrido de camara guionizado por tiempo simulado, no por reloj real.
const RECORRIDO = [
	{ t: 0,   pos: [ 0, 12, 30 ], mira: [ 0, 0, 0 ] },
	{ t: 3,   pos: [ 20, 4, 12 ], mira: [ 0, 2, 0 ] },
	{ t: 6,   pos: [ 2, 1.6, 3 ], mira: [ 0, 1.6, - 10 ] },
	{ t: 9,   pos: [ - 25, 30, - 25 ], mira: [ 0, 0, 0 ] },
	{ t: 12,  pos: [ 0, 12, 30 ], mira: [ 0, 0, 0 ] }
];

function colocarCamara( camara, t ) {

	let i = 0;
	while ( i < RECORRIDO.length - 2 && RECORRIDO[ i + 1 ].t < t ) i ++;

	const a = RECORRIDO[ i ];
	const b = RECORRIDO[ i + 1 ];
	const k = MathUtils.clamp( ( t - a.t ) / ( b.t - a.t ), 0, 1 );
	const s = k * k * ( 3 - 2 * k );

	camara.position.set(
		MathUtils.lerp( a.pos[ 0 ], b.pos[ 0 ], s ),
		MathUtils.lerp( a.pos[ 1 ], b.pos[ 1 ], s ),
		MathUtils.lerp( a.pos[ 2 ], b.pos[ 2 ], s )
	);

	camara.lookAt(
		MathUtils.lerp( a.mira[ 0 ], b.mira[ 0 ], s ),
		MathUtils.lerp( a.mira[ 1 ], b.mira[ 1 ], s ),
		MathUtils.lerp( a.mira[ 2 ], b.mira[ 2 ], s )
	);

}
