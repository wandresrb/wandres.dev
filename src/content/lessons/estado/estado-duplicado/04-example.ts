// La carrera que solo ocurre en produccion: dos custodios, dos respuestas desordenadas.
async function cargarPagina(pagina: number) {
  const respuesta = await pedirItems(pagina)
  setItems(respuesta.items)                  // custodio uno
  setTotalDisponible(respuesta.total)        // custodio dos
  // Si dos llamadas se solapan, cada custodio puede quedarse con una respuesta distinta.
}
