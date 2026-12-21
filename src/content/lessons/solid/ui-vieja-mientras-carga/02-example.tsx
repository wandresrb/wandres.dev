// Primera carga (frío): id nunca resolvió -> Suspense muestra fallback
const [id, setId] = createSignal(1);
const [usuario] = createResource(id, obtenerUsuario);

// Más tarde (caliente): Ficha ya está en pantalla
startTransition(() => setId(2));
// Suspense NO vuelve al fallback: retiene la Ficha de id=1
// hasta que obtenerUsuario(2) resuelve
