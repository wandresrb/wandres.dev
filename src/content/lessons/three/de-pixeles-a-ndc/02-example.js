const puntero = new THREE.Vector2();

function actualizarPuntero( evento, canvas ) {

	const rect = canvas.getBoundingClientRect();

	const x = ( evento.clientX - rect.left ) / rect.width;
	const y = ( evento.clientY - rect.top ) / rect.height;

	puntero.x = x * 2 - 1;
	puntero.y = - ( y * 2 - 1 );

}
