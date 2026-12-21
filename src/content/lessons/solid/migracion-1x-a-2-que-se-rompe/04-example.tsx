// 1.x: recurso mas comprobaciones de estado repartidas por el JSX
const [datos] = createResource(id, cargar);
// en la vista: datos.loading, datos.error, guardias contra undefined

// 2.0: derivacion declarativa; carga y error suben a las fronteras
const datos = createAsync(() => cargar(id()));
// carga -> Suspense ; error -> ErrorBoundary ; valor -> datos()
