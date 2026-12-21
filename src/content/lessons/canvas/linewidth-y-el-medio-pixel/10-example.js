/**
 * Alinea una coordenada logica para que el trazo caiga en la rejilla real.
 * grosorLogico: el lineWidth que vas a usar, en unidades logicas.
 * escala: el factor por el que esta escalado el contexto.
 */
function alinearReal(coordenadaLogica, grosorLogico, escala) {
  const grosorReal = grosorLogico * escala;
  const posReal = coordenadaLogica * escala;
  const alineadaReal = Math.round(grosorReal) % 2 === 1
    ? Math.round(posReal) + 0.5
    : Math.round(posReal);
  return alineadaReal / escala;
}
