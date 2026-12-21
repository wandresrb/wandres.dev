const [critico] = createResource(cargar, { deferStream: true });
// el servidor no vacia el HTML hasta que 'critico' resuelve
