// Insercion y consulta con k funciones derivadas de dos hashes
function posiciones(elemento, k, m) {
  const a = hash1(elemento), b = hash2(elemento);
  const salida = [];
  for (let i = 0; i < k; i++) salida.push((a + i * b) % m);
  return salida;
}

function insertar(bits, elemento, k, m) {
  for (const p of posiciones(elemento, k, m)) bits[p] = 1;
}

function quizaContiene(bits, elemento, k, m) {
  return posiciones(elemento, k, m).every((p) => bits[p] === 1);
}
