// Documento como mapa de registros independientes: cada campo compite por separado
function fusionarDocumento(a, b) {
  const salida = {};
  for (const clave of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!(clave in a)) salida[clave] = b[clave];
    else if (!(clave in b)) salida[clave] = a[clave];
    else salida[clave] = fusionarLWW(a[clave], b[clave]);
  }
  return salida;
}

// Variante con diario: misma politica, pero la perdedora deja rastro
function fusionarConDiario(a, b, diario) {
  const gana = menor(a.sello, b.sello) ? b : a;
  const pierde = gana === a ? b : a;
  if (gana.valor !== pierde.valor) diario.push({ descartado: pierde, en: gana.sello });
  return gana;
}
