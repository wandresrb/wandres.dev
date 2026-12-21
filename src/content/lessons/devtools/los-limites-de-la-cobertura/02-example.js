// Cuatro patrones que ninguna herramienta de analisis puede seguir
const estado = 'error';

// 1. Clase construida por concatenacion: "alerta-error" no aparece en ningun sitio
elemento.className = 'alerta-' + estado;

// 2. Acceso a una tabla por clave calculada
const manejadores = { guardar, borrar, duplicar };
manejadores[accionDelUsuario]();     // ninguna de las tres parece llamada

// 3. Importacion con ruta construida
const modulo = await import(`./idiomas/${codigoDeIdioma}.js`);

// 4. Selector construido a partir de datos
document.querySelectorAll('[data-tipo="' + tipoRecibido + '"]');

// La version legible para las herramientas: nombres completos y explicitos
const CLASES = { error: 'alerta-error', aviso: 'alerta-aviso', ok: 'alerta-ok' };
elemento.className = CLASES[estado];   // los tres nombres aparecen literalmente
