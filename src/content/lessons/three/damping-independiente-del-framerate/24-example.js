// Devuelve la nueva posicion. velocidad es un objeto mutable { valor }.
function smoothDamp( actual, destino, velocidad, tiempoSuavizado, dt, velMax = Infinity ) {

	tiempoSuavizado = Math.max( 0.0001, tiempoSuavizado );

	const omega = 2 / tiempoSuavizado;
	const x = omega * dt;

	// Aproximacion racional de e^(-x), estable y sin llamar a Math.exp.
	const exp = 1 / ( 1 + x + 0.48 * x * x + 0.235 * x * x * x );

	let cambio = actual - destino;
	const cambioMax = velMax * tiempoSuavizado;
	cambio = Math.max( - cambioMax, Math.min( cambio, cambioMax ) );

	const objetivo = actual - cambio;
	const temp = ( velocidad.valor + omega * cambio ) * dt;

	velocidad.valor = ( velocidad.valor - omega * temp ) * exp;

	let salida = objetivo + ( cambio + temp ) * exp;

	// Evitar sobrepasar el destino.
	if ( ( destino - actual > 0 ) === ( salida > destino ) ) {

		salida = destino;
		velocidad.valor = ( salida - destino ) / dt;

	}

	return salida;

}
