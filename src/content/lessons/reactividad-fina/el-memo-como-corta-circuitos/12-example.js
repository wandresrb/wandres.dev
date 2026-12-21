// En vez de un memo con un objeto, dos memos con primitivos.
// Cada uno corta por su cuenta.
const textoFiltro = memo(() => consulta().trim().toLowerCase());
const paginaActual = memo(() => Math.max(1, pagina()));
