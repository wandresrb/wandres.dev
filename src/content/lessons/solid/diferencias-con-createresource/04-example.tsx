import { createAsync } from "@solidjs/router";

const usuario = createAsync(() => getUsuario(props.id));

usuario();          // el valor; SUSPENDE si aun no esta
usuario.latest;     // ultimo valor sin suspender
// loading  -> lo maneja <Suspense>
// error    -> lo maneja <ErrorBoundary>
// refetch  -> revalidate(getUsuario.key) del router
