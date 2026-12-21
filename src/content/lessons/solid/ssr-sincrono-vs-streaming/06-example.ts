// El render en streaming NO enviara el shell hasta que este dato resuelva.
const articulo = createAsync(() => cargarArticulo(params.slug), { deferStream: true });

// Lo mismo con createResource:
const [datos] = createResource(fuente, buscar, { deferStream: true });
