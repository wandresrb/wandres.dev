// BLOQUEA: la llamada se conserva aunque nadie use TABLA
export const TABLA = construirTabla();

// BLOQUEA: la instancia se crea siempre
export const cliente = new ClienteApi({ base: '/api' });

// BLOQUEA: el registro ocurre al importar
registrarFormato('fecha', formateadorFecha);
