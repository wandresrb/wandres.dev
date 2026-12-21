createEffect((anterior) => {
  const actual = props.pagina;
  if (anterior !== undefined && actual !== anterior) {
    registrarNavegacion(anterior, actual);   // solo cuando de verdad cambio
  }
  return actual;                             // sera el `anterior` del proximo run
}, undefined);
