// asi un framework construye su createEffect sobre el Watcher estandar
function createEffect(fn: () => void) {
  let watcher: Signal.subtle.Watcher;
  const comp = new Signal.Computed(() => { fn(); });
  const flush = () => {
    for (const s of watcher.getPending()) s.get();  // reevalua lo sucio
    watcher.watch();                                 // se rearma para el futuro
  };
  watcher = new Signal.subtle.Watcher(() => queueMicrotask(flush));
  watcher.watch(comp);
  comp.get();          // primera corrida: arranca el rastreo de dependencias
}
