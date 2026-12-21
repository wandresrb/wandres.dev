// esqueleto: pide memoria al kernel y gestiona una lista de bloques libres.
// cada bloque lleva una cabecera con su tamaño y si está libre.
// malloc: busca un hueco suficiente (o pide más al kernel);
// free: marca el bloque libre y fusiona con vecinos libres (coalescing).
void *mi_malloc(size_t n);
void  mi_free(void *p);
