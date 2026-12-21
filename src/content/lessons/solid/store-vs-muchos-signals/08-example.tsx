// Claves dinámicas: un índice de registros por id
const [porId, setPorId] = createStore<Record<string, Registro>>({});
setPorId(id, "leido", true); // ruta con clave calculada en runtime
