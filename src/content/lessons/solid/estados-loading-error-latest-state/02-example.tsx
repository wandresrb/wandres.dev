const [usuario] = createResource(id, traerUsuario);

usuario();          // el valor: Usuario | undefined
usuario.loading;    // boolean: hay una peticion en vuelo
usuario.error;      // el error si el fetcher rechazo, undefined si no
usuario.latest;     // el ultimo valor conocido, sin suspender
usuario.state;      // "unresolved" | "pending" | "ready" | "refreshing" | "errored"
