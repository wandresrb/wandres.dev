// Automatiza el ciclo de repeticion y registra la degradacion por vuelta
async function medirDegradacion(ciclo, vueltas = 50, cada = 10) {
  const medidas = [];
  const usoMemoria = () => performance.memory?.usedJSHeapSize ?? null;

  for (let i = 1; i <= vueltas; i++) {
    const t0 = performance.now();
    await ciclo(i);
    const ms = performance.now() - t0;
    if (i === 1 || i % cada === 0 || i === vueltas) {
      medidas.push({
        vuelta: i,
        ms: Math.round(ms),
        nodos: document.querySelectorAll('*').length,
        escuchasAprox: typeof getEventListeners === 'function' ? '(usa la consola)' : 'n/d',
        heapMB: usoMemoria() ? +(usoMemoria() / 1048576).toFixed(1) : null
      });
    }
  }

  console.table(medidas);
  const primera = medidas[0].ms, ultima = medidas.at(-1).ms;
  const factor = (ultima / primera).toFixed(2);
  console.log('Factor de degradacion:', factor + 'x',
    factor > 1.5 ? '-> hay degradacion, investiga memoria y estructuras' : '-> estable');
  return medidas;
}

// Ejemplo ejecutable: un ciclo que degrada a proposito
const acumulador = [];
await medirDegradacion(async (i) => {
  const nodo = document.createElement('div');
  nodo.textContent = 'ciclo ' + i;
  document.body.append(nodo);
  acumulador.push(nodo);          // referencia que impide liberar
  nodo.remove();                  // se quita del DOM pero no de memoria
  acumulador.forEach(n => n.textContent.length); // trabajo proporcional al acumulado
}, 60, 10);
