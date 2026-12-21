// Un objeto y, por defecto, todos sus descendientes.
const hits = raycaster.intersectObject( modelo, true );

// Varios objetos. Aqui casi siempre quieres recursive en false.
const hits = raycaster.intersectObjects( mallas, false );

// Tercer argumento: array reutilizable para no generar basura.
const buffer = [];

function consultar() {

	buffer.length = 0;
	raycaster.intersectObjects( mallas, false, buffer );
	return buffer;

}
