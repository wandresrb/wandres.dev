// Un buffer por tamano de pagina, reutilizado durante toda la sesion
const PAGINA = 4096;
const scratch = new Uint8Array(PAGINA);

function leerPagina(h, n) {
  const leidos = h.read(scratch, { at: n * PAGINA });
  if (leidos !== PAGINA) throw new Error('PAGINA_INCOMPLETA');
  return scratch;                  // valido hasta la siguiente lectura
}
