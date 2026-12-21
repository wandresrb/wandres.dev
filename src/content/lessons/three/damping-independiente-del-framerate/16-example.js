function restante( lambda, dt, pasos ) {

	let x = 1;

	for ( let i = 0; i < pasos; i ++ ) {

		x = MathUtils.damp( x, 0, lambda, dt );

	}

	return x;

}

console.log( restante( 6, 1 / 30, 30 ) );    // 0.002478...
console.log( restante( 6, 1 / 60, 60 ) );    // 0.002478...
console.log( restante( 6, 1 / 144, 144 ) );  // 0.002478...
