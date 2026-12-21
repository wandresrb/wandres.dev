const mayor = (x, y) => (menor(x, y) ? y : x);

function fusionarRegistroAnidado(a, b, fusionarValor) {
  if (a.oid === b.oid) {
    // Mismo objeto: nadie asigno, hay ediciones concurrentes dentro
    return { oid: a.oid, sello: mayor(a.sello, b.sello), valor: fusionarValor(a.valor, b.valor) };
  }
  // Objetos distintos: dos asignaciones concurrentes, y la perdedora queda alcanzable
  const gana = menor(a.sello, b.sello) ? b : a;
  const pierde = gana === a ? b : a;
  return { ...gana, huerfanos: [...(gana.huerfanos ?? []), pierde] };
}
