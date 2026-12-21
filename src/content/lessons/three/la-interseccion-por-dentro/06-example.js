// Colocar un objeto pegado a la superficie con orientacion suave.
if ( hit.normal ) {

	marcador.position.copy( hit.point ).addScaledVector( hit.normal, 0.01 );
	marcador.lookAt( hit.point.clone().add( hit.normal ) );

}

// Rebotar una particula: aqui interesa la normal plana del triangulo,
// pero hay que pasarla a mundo, porque face.normal esta en espacio local.
const normalMundo = hit.face.normal
	.clone()
	.transformDirection( hit.object.matrixWorld );

velocidad.reflect( normalMundo );
