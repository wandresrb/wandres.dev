// Antipatron: la dependencia es un objeto nuevo en cada render
const opciones = { orden: "asc" };             // referencia distinta siempre
const datos = useMemo(() => procesar(filas, opciones), [filas, opciones]);
// resultado: la cache nunca acierta y el memo recomputa en cada render

// Correccion: depende de primitivos estables, no de un objeto recien creado
const datos = useMemo(() => procesar(filas, { orden }), [filas, orden]);
