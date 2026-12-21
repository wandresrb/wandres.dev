const ACEPTADOS = new Set(["page", "sort", "lang"]);

function canonica(entrada: URL): URL {
  const salida = new URL(entrada.origin + entrada.pathname);
  for (const [k, v] of entrada.searchParams) {
    if (ACEPTADOS.has(k)) salida.searchParams.append(k, v);
  }
  salida.searchParams.sort();
  return salida;
}
