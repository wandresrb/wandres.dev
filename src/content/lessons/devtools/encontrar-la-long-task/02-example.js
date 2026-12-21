// Vigilante de tareas largas con atribucion y resumen periodico
(() => {
  const tareas = [];
  const obsTarea = new PerformanceObserver(l => {
    for (const t of l.getEntries()) {
      tareas.push({
        inicioMs: Math.round(t.startTime),
        duracionMs: Math.round(t.duration),
        // La atribucion de longtask es pobre: casi siempre dice "window".
        contenedor: t.attribution?.[0]?.containerType || 'desconocido',
        nombre: t.attribution?.[0]?.containerName || ''
      });
      if (t.duration > 200) console.warn('Tarea de', Math.round(t.duration), 'ms en', Math.round(t.startTime));
    }
  });
  obsTarea.observe({ type: 'longtask', buffered: true });

  window.tareasLargas = () => {
    if (!tareas.length) return 'Ninguna tarea larga registrada todavia.';
    const total = tareas.reduce((s, t) => s + t.duracionMs, 0);
    const bloqueante = tareas.reduce((s, t) => s + Math.max(0, t.duracionMs - 50), 0);
    console.table(tareas.slice().sort((a, b) => b.duracionMs - a.duracionMs).slice(0, 20));
    console.log('Tareas largas:', tareas.length,
      '| Tiempo total en tareas largas:', total, 'ms',
      '| Tiempo bloqueante acumulado:', bloqueante, 'ms');
    return tareas.length;
  };

  console.log('Vigilando tareas largas. Ejecuta tareasLargas() cuando quieras el resumen.');
})();
