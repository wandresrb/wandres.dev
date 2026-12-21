// 1.x: el estado de carga vive fuera del grafo y lo compruebas a mano
const [datos] = createResource(id, cargar);
const inicial = () => (datos.loading ? "..." : datos().nombre[0]);

// 2.0: el estado vive en el nodo; leer suspende, no devuelve un centinela
const datos = createAsync(() => cargar(id()));
const inicial = () => datos().nombre[0]; // sin comprobar loading en ningun lado
