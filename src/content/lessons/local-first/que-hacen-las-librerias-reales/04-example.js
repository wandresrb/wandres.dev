// La forma que adopta el reparto en cualquier biblioteca
const artefacto = exportarSuperficial(doc, corte);
// la biblioteca sabe: como serializar, que descartar dado un corte, como verificar
// tu tienes que saber: cual es el corte, quien queda fuera y que le dices

if (!puedeIntegrar(entrante, artefacto.corte)) {
  aplicarPolitica(entrante);   // rechazar, reconstruir o rescatar
}
