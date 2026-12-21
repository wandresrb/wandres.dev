// Deteccion automatizada de fugas: el ciclo de los tres snapshots, en CI
async function detectarFuga(cliente, ciclo, vueltas = 10) {
  await cliente.enviar('HeapProfiler.enable');

  const medirMonton = async () => {
    await cliente.enviar('HeapProfiler.collectGarbage');
    const { result } = await cliente.enviar('Runtime.evaluate', {
      expression: 'performance.memory ? performance.memory.usedJSHeapSize : 0',
      returnByValue: true
    });
    return result.value;
  };

  await ciclo();                       // calentamiento: inicializa lo perezoso
  const base = await medirMonton();

  for (let i = 0; i < vueltas; i++) await ciclo();
  const despues = await medirMonton();

  const crecimientoMB = (despues - base) / 1048576;
  const porCiclo = crecimientoMB / vueltas;
  console.log('Crecimiento total:', crecimientoMB.toFixed(2), 'MB |',
    'por ciclo:', (porCiclo * 1024).toFixed(1), 'KB');
  return { crecimientoMB, porCicloKB: porCiclo * 1024 };
}
