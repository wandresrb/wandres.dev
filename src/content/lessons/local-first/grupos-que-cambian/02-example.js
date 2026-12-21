// Una epoca por cambio de composicion, con material fresco en cada salto
function aplicar(estado, propuesta) {
  const miembros = propuesta.tipo === 'quitar'
    ? estado.miembros.filter(m => m !== propuesta.quien)
    : [...estado.miembros, propuesta.quien];

  const claveNueva = derivar(estado.claveRaiz, aleatorioFresco());
  return { epoca: estado.epoca + 1, miembros, claveRaiz: claveNueva };
}
