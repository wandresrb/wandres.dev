// El ciclo leer-modificar-escribir sin atomicidad: la raiz del problema
const doc = await cargar()             // ambos leen la version 42
doc.parrafos[0] = 'texto de Ana'       // Ana modifica su copia en memoria
await guardar(doc)                     // escribe el documento entero

// Bruno, en paralelo, sobre su propia copia de la version 42
const doc = await cargar()
doc.parrafos[2] = 'texto de Bruno'
await guardar(doc)                     // pisa el parrafo 0 de Ana, sin error
