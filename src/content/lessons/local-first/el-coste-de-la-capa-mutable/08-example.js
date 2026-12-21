// Actualizar la capa mutable exige lo mismo que siempre: comparar e intercambiar
async function avanzar(ref, raizEsperada, raizNueva) {
  const ok = await registro.compararEIntercambiar(ref, raizEsperada, raizNueva);
  if (!ok) throw new Error('otro escritor se adelanto: hay que fusionar');
  return raizNueva;
}
