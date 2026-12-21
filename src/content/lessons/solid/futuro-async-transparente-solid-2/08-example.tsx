// este codigo de 2026 no cambia de forma cuando el async baje al nucleo
const usuario = createAsync(() => getUsuario(id()));
const amigos = createAsync(() => getAmigosDe(usuario().id)); // encadenado, se lee sincrono

// la carga sigue siendo un Suspense, el error un ErrorBoundary, la lectura una llamada
const primero = () => amigos()[0]?.nombre ?? "sin amigos";
