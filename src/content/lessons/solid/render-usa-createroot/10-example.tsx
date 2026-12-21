// Esquema de hydrate: contexto de hidratacion mas el render de siempre.
function hydrate(code, element, options = {}) {
  activarContextoDeHidratacion(options); // ids, eventos diferidos, registro
  const dispose = render(code, element, {
    ...options,
    nodosExistentes: [...element.childNodes], // adoptar, no crear
  });
  desactivarContextoDeHidratacion();
  return dispose;
}
