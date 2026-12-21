// lambda a partir de la vida media, en segundos.
const lambda = Math.LN2 / vidaMedia;

// O directamente, sin pasar por lambda:
function dampPorVidaMedia( x, destino, vidaMedia, dt ) {

	const factor = 1 - Math.pow( 2, - dt / vidaMedia );
	return x + ( destino - x ) * factor;

}
