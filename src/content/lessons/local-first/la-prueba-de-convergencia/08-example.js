function* permutaciones(a) {
  if (a.length <= 1) { yield a; return; }
  for (let i = 0; i < a.length; i++)
    for (const resto of permutaciones([...a.slice(0, i), ...a.slice(i + 1)]))
      yield [a[i], ...resto];
}

const finales = new Set();
for (const orden of permutaciones([0, 1, 2, 3, 4, 5, 6])) {
  const { ana, deBeto } = escena();                 // escenario recien montado
  for (const i of orden) recibir(ana, deBeto[i]);
  finales.add(texto(ana) + "|" + ana.pendientes.length);
}
console.log("resultados distintos:", [...finales]);
