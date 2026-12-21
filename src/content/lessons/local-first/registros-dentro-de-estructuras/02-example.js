function fusionarMapa(a, b, fusionarValor) {
  const salida = {};
  for (const clave of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!(clave in a)) salida[clave] = b[clave];
    else if (!(clave in b)) salida[clave] = a[clave];
    else salida[clave] = fusionarValor(clave, a[clave], b[clave]);
  }
  return salida;
}
