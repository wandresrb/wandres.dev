// Misma forma, clases opuestas: decide el dueno, no el tipo.
type Producto = { id: string; nombre: string };
type Tarea = { id: string; texto: string };

const productos: Producto[] = await traerDeLaApi(); // servidor: copia remota que envejece sola
const tareas: Tarea[] = [];                          // cliente: el usuario las crea, nadie mas las toca
