// La misma configuracion, en las dos representaciones.
// Conjunto formal: { raiz, Sesion, Panel, Detalle }
const valorXState = { sesion: { panel: 'detalle' } }

// Con una region paralela dentro de panel:
// Conjunto formal: { raiz, Sesion, Panel, Datos, Cargando, Editor, Abierto }
const conParalelo = { sesion: { panel: { datos: 'cargando', editor: 'abierto' } } }

// Y un estado atomico en la raiz, el caso degenerado:
// Conjunto formal: { raiz, Bloqueada }
const atomico = 'bloqueada'
