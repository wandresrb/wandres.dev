// La misma operacion, con la senal conservada: el coste anadido es una linea
function fusionarConRegistro(a, b, contexto) {
  const concurrentes = comparar(a.vv, b.vv) === "concurrentes";
  const ganador = a.ts > b.ts || (a.ts === b.ts && a.replica > b.replica) ? a : b;

  if (concurrentes) {
    contexto.registrar({ campo: a.campo, ganador, descartado: ganador === a ? b : a });
  }
  return ganador;
}
