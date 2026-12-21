// Evaluar el predicado contra la fila, no contra el resultado guardado
function afecta(suscripcion, cambio) {
  const { antes, despues } = cambio;
  const p = suscripcion.predicado;              // representacion estructurada, no una cadena
  return (antes && p(antes)) || (despues && p(despues));
}
