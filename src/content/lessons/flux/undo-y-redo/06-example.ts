// La historia guarda intencion del usuario, no transiciones del programa.
const esIntencion = (a: AnyAction) =>
  a.type.startsWith('documento/') && !a.meta?.remota && !a.meta?.desdeServidor

const ignorar = (a: AnyAction) => !esIntencion(a)
