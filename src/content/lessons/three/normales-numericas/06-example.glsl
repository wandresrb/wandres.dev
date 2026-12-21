// A) Menos octavas para la normal que para la altura.
// El detalle fino apenas cambia la orientacion y si multiplica el coste.
float alturaDetalle( vec2 xy ) { return fbmSeisOctavas( xy ) * uAmplitud; }
float alturaGruesa( vec2 xy )  { return fbmTresOctavas( xy ) * uAmplitud; }
