// Sobreviven exactamente los valores que nadie domina causalmente
function fusionarMultivalor(izq, der) {
  const candidatos = [...izq, ...der];
  return candidatos.filter(
    (v) => !candidatos.some((otro) => comparar(otro.vv, v.vv) === "otro sucede despues")
  );
}

// Resolver es escribir un valor que domina a todos los hermanos
function resolverCon(valor, hermanos, replica) {
  const vv = unirVectores(hermanos.map((h) => h.vv));
  return [{ valor, vv: incrementar(vv, replica), replica }];
}
