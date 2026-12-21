// El factor 0.1 por frame a 60 fps equivale a:
const lambda = - 60 * Math.log( 1 - 0.1 );   // 6.3216...

// O sin convertir, la forma directa:
function dampComoSesenta( x, destino, factor60, dt ) {

	const f = 1 - Math.pow( 1 - factor60, dt * 60 );
	return x + ( destino - x ) * f;

}
