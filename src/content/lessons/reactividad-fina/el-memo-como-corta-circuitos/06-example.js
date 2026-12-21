// Mal candidato: cuerpo carisimo, un solo consumidor, cambia siempre
const transformado = memo(() => datos().map(transformacionPesada));
// El memo no ahorra nada: el consumidor lo iba a pedir igual y el valor
// siempre es distinto. Solo evita recalculos si se lee dos veces.

// Buen candidato: cuerpo trivial, ochenta consumidores, casi nunca cambia
const modoCompacto = memo(() => anchoVentana() < 720);
// El ancho cambia en cada pixel de un redimensionado; el booleano
// cambia dos veces en toda la operacion. Corta ochenta subarboles.
