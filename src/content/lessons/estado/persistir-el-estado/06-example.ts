// El viaje por JSON pierde tipos. Reconstruyelos al hidratar.
const crudo = JSON.parse(localStorage.getItem('sesion') ?? '{}')
const sesion = {
  ...crudo,
  creadoEn: new Date(crudo.creadoEn),      // cadena -> Date
  etiquetas: new Set(crudo.etiquetas ?? []) // array -> Set
}
