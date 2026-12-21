// ELIMINABLE: inicializacion perezosa, cero trabajo al importar
let _tabla = null;
export const obtenerTabla = () => (_tabla ??= construirTabla());

// ELIMINABLE: la instancia se crea en la primera llamada
let _cliente = null;
export const obtenerCliente = () => (_cliente ??= new ClienteApi({ base: '/api' }));

// ELIMINABLE: el registro es explicito y esta en el punto de entrada
export function registrarFormatos() { registrarFormato('fecha', formateadorFecha); }
