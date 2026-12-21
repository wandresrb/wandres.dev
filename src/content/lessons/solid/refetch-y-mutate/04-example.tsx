const [feed, { refetch }] = createResource(traerFeed);

// un boton que recarga a mano
<button onClick={() => refetch()}>Actualizar</button>;

// o un refresco periodico, atado al ciclo de vida
const id = setInterval(refetch, 30_000);
onCleanup(() => clearInterval(id));
