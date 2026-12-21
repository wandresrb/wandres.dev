// Densidad por defecto 1. Una esfera de radio 1 pesa unos 4.19.
const col = RAPIER.ColliderDesc.ball( 1 ).setDensity( 2 );
mundo.createCollider( col, cuerpo );
