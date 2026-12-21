// Registro por campo que conserva el valor descartado
function fusionarCampo(local, remoto) {
  const gana = comparar(remoto.sello, local.sello) > 0 ? remoto : local;
  const pierde = gana === remoto ? local : remoto;
  if (gana.valor === pierde.valor) return gana;
  return { ...gana, descartados: [...(gana.descartados ?? []), pierde] };
}
